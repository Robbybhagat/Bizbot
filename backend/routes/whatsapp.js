const express = require('express');
const router = express.Router();
const { receiveMessage, simulateMessage, sendMessage } = require('../controllers/whatsapp');
const { protect } = require('../middleware/auth');

// Public webhook route called by Twilio API
router.post('/webhook/:businessId', receiveMessage);

// Protected routes called by dashboard frontend
router.post('/simulate', protect, simulateMessage);
router.post('/send', protect, sendMessage);

module.exports = router;
