const Prescription = require('../models/Prescription');
const Appointment = require('../models/Appointment');

// @desc    Create or update prescription for an appointment (Doctor only)
// @route   POST /api/prescriptions
exports.createPrescription = async (req, res) => {
  try {
    const { appointmentId, diagnosis, medications, labTests, advice, followUpDate } = req.body;

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    if (appointment.doctor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the consulting doctor can issue a prescription' });
    }

    let prescription = await Prescription.findOne({ appointment: appointmentId });

    if (prescription) {
      prescription.diagnosis = diagnosis;
      prescription.medications = medications;
      prescription.labTests = labTests || [];
      prescription.advice = advice || '';
      prescription.followUpDate = followUpDate || '';
      await prescription.save();
    } else {
      prescription = await Prescription.create({
        appointment: appointmentId,
        doctor: req.user._id,
        patient: appointment.patient,
        diagnosis,
        medications,
        labTests: labTests || [],
        advice: advice || '',
        followUpDate: followUpDate || '',
      });
    }

    appointment.status = 'Completed';
    await appointment.save();

    const populated = await Prescription.findById(prescription._id)
      .populate('doctor', 'name specialization qualification email phone')
      .populate('patient', 'name age gender bloodGroup email phone')
      .populate('appointment', 'date timeSlot consultationType symptoms');

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get prescription by appointment ID
// @route   GET /api/prescriptions/appointment/:appointmentId
exports.getPrescriptionByAppointment = async (req, res) => {
  try {
    const prescription = await Prescription.findOne({
      appointment: req.params.appointmentId,
    })
      .populate('doctor', 'name specialization qualification email phone')
      .populate('patient', 'name age gender bloodGroup email phone')
      .populate('appointment', 'date timeSlot consultationType symptoms');

    if (!prescription) {
      return res.status(404).json({ message: 'No prescription found for this appointment' });
    }

    res.json(prescription);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all prescriptions for logged-in patient or doctor
// @route   GET /api/prescriptions
exports.getMyPrescriptions = async (req, res) => {
  try {
    const filter = req.user.role === 'doctor' ? { doctor: req.user._id } : { patient: req.user._id };
    const prescriptions = await Prescription.find(filter)
      .populate('doctor', 'name specialization qualification')
      .populate('patient', 'name age gender bloodGroup')
      .populate('appointment', 'date timeSlot')
      .sort({ createdAt: -1 });

    res.json(prescriptions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
