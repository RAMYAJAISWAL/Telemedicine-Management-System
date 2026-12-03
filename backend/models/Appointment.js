const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: { type: String, required: true }, // YYYY-MM-DD
    timeSlot: { type: String, required: true },
    consultationType: {
      type: String,
      enum: ['Chat'],
      default: 'Chat',
    },
    symptoms: { type: String, required: true },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Completed', 'Cancelled'],
      default: 'Confirmed',
    },
    fee: { type: Number, required: true },
    paymentStatus: {
      type: String,
      enum: ['Pending', 'Paid'],
      default: 'Paid',
    },
    roomId: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Appointment', appointmentSchema);
