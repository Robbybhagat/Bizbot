const User = require('../models/User');
const Business = require('../models/Business');
const jwt = require('jsonwebtoken');

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'super_secret_bizbot_jwt_key_987654321', {
    expiresIn: '30d',
  });
};

// @desc    Register a new user and business
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const { name, email, password, businessName, businessType } = req.body;

    if (!name || !email || !password || !businessName || !businessType) {
      return res.status(400).json({ success: false, message: 'Please provide all fields' });
    }

    // Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }

    // Create Business first (ownerId linked after User is created)
    const business = await Business.create({
      name: businessName,
      type: businessType,
    });

    // Create User
    const user = await User.create({
      name,
      email,
      password,
      businessId: business._id,
      role: 'admin',
    });

    // Link Business to Owner
    business.ownerId = user._id;
    await business.save();

    // Generate Token
    const token = generateToken(user._id);

    // Exclude password from response
    user.password = undefined;

    res.status(201).json({
      success: true,
      token,
      user,
      business,
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const mongoose = require('mongoose');
    console.log(`[LOGIN] Attempt for: ${email} | DB readyState: ${mongoose.connection.readyState}`);

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please enter email and password' });
    }

    // Check for user
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Fetch user's business
    const business = await Business.findById(user.businessId);

    // Generate Token
    const token = generateToken(user._id);

    // Remove password field
    user.password = undefined;

    res.status(200).json({
      success: true,
      token,
      user,
      business,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const business = await Business.findById(req.user.businessId);

    res.status(200).json({
      success: true,
      user,
      business,
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update business details
// @route   PUT /api/auth/business
// @access  Private
exports.updateBusiness = async (req, res) => {
  try {
    const business = await Business.findByIdAndUpdate(
      req.user.businessId,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      success: true,
      business,
    });
  } catch (error) {
    console.error('Update business error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

