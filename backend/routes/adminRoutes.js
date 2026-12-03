const express = require('express');
const router = express.Router();
const { getAdminDashboard, toggleDoctorVerification } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/dashboard', protect, authorize('admin'), getAdminDashboard);
router.patch('/doctors/:id/verify', protect, authorize('admin'), toggleDoctorVerification);

module.exports = router;
