const crypto = require('crypto');
const Appointment = require('../models/Appointment');
const User = require('../models/User');

// @desc    Book a new appointment
// @route   POST /api/appointments
exports.bookAppointment = async (req, res) => {
  try {
    const { doctorId, date, timeSlot, symptoms } = req.body;

    const doctor = await User.findOne({ _id: doctorId, role: 'doctor', isVerified: true });
    if (!doctor) {
      return res.status(404).json({ message: 'Verified doctor not found' });
    }

    const slotTaken = await Appointment.findOne({
      doctor: doctorId,
      date,
      timeSlot,
      status: { $ne: 'Cancelled' },
    });

    if (slotTaken) {
      return res.status(400).json({ message: 'This time slot is already booked' });
    }

    const roomId = `medi-${crypto.randomBytes(5).toString('hex')}`;

    const appointment = await Appointment.create({
      patient: req.user._id,
      doctor: doctor._id,
      date,
      timeSlot,
      consultationType: 'Chat',
      symptoms,
      fee: doctor.consultationFee,
      status: 'Confirmed',
      paymentStatus: 'Paid',
      roomId,
    });

    const populated = await Appointment.findById(appointment._id)
      .populate('patient', 'name email phone age gender bloodGroup')
      .populate('doctor', 'name email specialization qualification consultationFee');

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get appointments for logged-in user (Patient, Doctor, or Admin)
// @route   GET /api/appointments
exports.getAppointments = async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'patient') {
      filter.patient = req.user._id;
    } else if (req.user.role === 'doctor') {
      filter.doctor = req.user._id;
    }

    const appointments = await Appointment.find(filter)
      .populate('patient', 'name email phone age gender bloodGroup medicalHistory')
      .populate('doctor', 'name email specialization qualification consultationFee')
      .sort({ date: -1, createdAt: -1 });

    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single appointment details
// @route   GET /api/appointments/:id
exports.getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patient', 'name email phone age gender bloodGroup medicalHistory')
      .populate('doctor', 'name email specialization qualification consultationFee');

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    const isParticipant =
      appointment.patient._id.toString() === req.user._id.toString() ||
      appointment.doctor._id.toString() === req.user._id.toString() ||
      req.user.role === 'admin';

    if (!isParticipant) {
      return res.status(403).json({ message: 'Not authorized to view this appointment' });
    }

    res.json(appointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update appointment status
// @route   PATCH /api/appointments/:id/status
exports.updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    appointment.status = status;
    await appointment.save();

    res.json(appointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
