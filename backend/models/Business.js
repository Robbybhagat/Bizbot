const mongoose = require('mongoose');

const BusinessSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a business name'],
    trim: true,
  },
  type: {
    type: String,
    required: [true, 'Please specify business type'],
    enum: ['clinic', 'gym', 'tutor', 'restaurant', 'shop'],
  },
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  phone: {
    type: String,
    default: '',
  },
  address: {
    type: String,
    default: '',
  },
  hours: {
    type: String,
    default: '9:00 AM - 6:00 PM',
  },
  twilioSid: {
    type: String,
    default: '',
  },
  twilioToken: {
    type: String,
    default: '',
  },
  openaiKey: {
    type: String,
    default: '',
  },
  whatsappNumber: {
    type: String,
    default: '',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Business', BusinessSchema);
