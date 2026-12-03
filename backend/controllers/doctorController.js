const User = require('../models/User');
const Appointment = require('../models/Appointment');

// @desc    Get all verified doctors (with optional search & specialization filter)
// @route   GET /api/doctors
exports.getDoctors = async (req, res) => {
  try {
    const { specialization, search } = req.query;
    const query = { role: 'doctor', isVerified: true };

    if (specialization && specialization !== 'All') {
      query.specialization = { $regex: specialization, $options: 'i' };
    }
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { specialization: { $regex: search, $options: 'i' } },
        { qualification: { $regex: search, $options: 'i' } },
      ];
    }

    const doctors = await User.find(query).select('-password');
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single doctor by ID and booked slots for a given date
// @route   GET /api/doctors/:id
exports.getDoctorById = async (req, res) => {
  try {
    const doctor = await User.findOne({ _id: req.params.id, role: 'doctor' }).select('-password');
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    let bookedSlots = [];
    if (req.query.date) {
      const existing = await Appointment.find({
        doctor: doctor._id,
        date: req.query.date,
        status: { $ne: 'Cancelled' },
      });
      bookedSlots = existing.map((a) => a.timeSlot);
    }

    res.json({ doctor, bookedSlots });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
