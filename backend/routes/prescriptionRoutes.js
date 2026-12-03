const express = require('express');
const router = express.Router();
const {
  createPrescription,
  getPrescriptionByAppointment,
  getMyPrescriptions,
} = require('../controllers/prescriptionController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('doctor'), createPrescription);
router.get('/', protect, getMyPrescriptions);
router.get('/appointment/:appointmentId', protect, getPrescriptionByAppointment);

module.exports = router;
