const express = require('express');
const router = express.Router();
const { register, login, getMe, updateBusiness } = require('../controllers/auth');
const { protect } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/business', protect, updateBusiness);

module.exports = router;
