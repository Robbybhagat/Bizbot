const mongoose = require('mongoose');

const AppointmentSchema = new mongoose.Schema({
  businessId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Business',
    required: true,
  },
  customerName: {
    type: String,
    required: [true, 'Please add a customer name'],
    trim: true,
  },
  customerPhone: {
    type: String,
    required: [true, 'Please add a customer phone number'],
    trim: true,
  },
  service: {
    type: String,
    required: [true, 'Please specify the service'],
    trim: true,
  },
  dateTime: {
    type: Date,
    required: [true, 'Please specify appointment date and time'],
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled'],
    default: 'pending',
  },
  notes: {
    type: String,
    default: '',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Appointment', AppointmentSchema);
