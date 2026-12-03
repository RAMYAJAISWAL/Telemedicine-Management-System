const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');

// @desc    Get platform stats and user lists (Admin only)
// @route   GET /api/admin/dashboard
exports.getAdminDashboard = async (req, res) => {
  try {
    const totalPatients = await User.countDocuments({ role: 'patient' });
    const totalDoctors = await User.countDocuments({ role: 'doctor' });
    const pendingDoctors = await User.find({ role: 'doctor', isVerified: false }).select('-password');
    const allDoctors = await User.find({ role: 'doctor' }).select('-password');
    const totalAppointments = await Appointment.countDocuments();
    const completedAppointments = await Appointment.countDocuments({ status: 'Completed' });
    const totalPrescriptions = await Prescription.countDocuments();

    const paidAppointments = await Appointment.find({ paymentStatus: 'Paid', status: { $ne: 'Cancelled' } });
    const totalRevenue = paidAppointments.reduce((acc, item) => acc + (item.fee || 0), 0);

    res.json({
      stats: {
        totalPatients,
        totalDoctors,
        pendingVerificationCount: pendingDoctors.length,
        totalAppointments,
        completedAppointments,
        totalPrescriptions,
        totalRevenue,
      },
      pendingDoctors,
      allDoctors,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Verify or unverify a doctor
// @route   PATCH /api/admin/doctors/:id/verify
exports.toggleDoctorVerification = async (req, res) => {
  try {
    const doctor = await User.findOne({ _id: req.params.id, role: 'doctor' });
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    doctor.isVerified = !doctor.isVerified;
    await doctor.save();
    res.json({ message: `Doctor verification set to ${doctor.isVerified}`, doctor });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
