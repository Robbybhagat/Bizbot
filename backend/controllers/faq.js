const FAQ = require('../models/FAQ');

// @desc    Get all FAQs for business
// @route   GET /api/faq
// @access  Private
exports.getFAQs = async (req, res) => {
  try {
    const faqs = await FAQ.find({ businessId: req.user.businessId }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: faqs.length,
      faqs,
    });
  } catch (error) {
    console.error('Get FAQs error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new FAQ
// @route   POST /api/faq
// @access  Private
exports.createFAQ = async (req, res) => {
  try {
    const { question, answer, keywords, isActive } = req.body;

    if (!question || !answer) {
      return res.status(400).json({ success: false, message: 'Please provide question and answer' });
    }

    // Standardize keywords to lowercase array
    let formattedKeywords = [];
    if (keywords) {
      formattedKeywords = Array.isArray(keywords)
        ? keywords.map((k) => k.trim().toLowerCase())
        : typeof keywords === 'string'
        ? keywords.split(',').map((k) => k.trim().toLowerCase()).filter(Boolean)
        : [];
    }

    const faq = await FAQ.create({
      businessId: req.user.businessId,
      question,
      answer,
      keywords: formattedKeywords,
      isActive: isActive !== undefined ? isActive : true,
    });

    res.status(201).json({
      success: true,
      faq,
    });
  } catch (error) {
    console.error('Create FAQ error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update FAQ
// @route   PUT /api/faq/:id
// @access  Private
exports.updateFAQ = async (req, res) => {
  try {
    let faq = await FAQ.findById(req.params.id);

    if (!faq) {
      return res.status(404).json({ success: false, message: 'FAQ not found' });
    }

    // Make sure user owns business
    if (faq.businessId.toString() !== req.user.businessId.toString()) {
      return res.status(401).json({ success: false, message: 'Not authorized to update this FAQ' });
    }

    // Standardize keywords if they are being updated
    if (req.body.keywords) {
      req.body.keywords = Array.isArray(req.body.keywords)
        ? req.body.keywords.map((k) => k.trim().toLowerCase())
        : typeof req.body.keywords === 'string'
        ? req.body.keywords.split(',').map((k) => k.trim().toLowerCase()).filter(Boolean)
        : [];
    }

    faq = await FAQ.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      faq,
    });
  } catch (error) {
    console.error('Update FAQ error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete FAQ
// @route   DELETE /api/faq/:id
// @access  Private
exports.deleteFAQ = async (req, res) => {
  try {
    const faq = await FAQ.findById(req.params.id);

    if (!faq) {
      return res.status(404).json({ success: false, message: 'FAQ not found' });
    }

    // Make sure user owns business
    if (faq.businessId.toString() !== req.user.businessId.toString()) {
      return res.status(401).json({ success: false, message: 'Not authorized to delete this FAQ' });
    }

    await FAQ.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'FAQ deleted successfully',
    });
  } catch (error) {
    console.error('Delete FAQ error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
