const Lead = require('../models/Lead');

// @desc    Get all leads for business
// @route   GET /api/leads
// @access  Private
exports.getLeads = async (req, res) => {
  try {
    const leads = await Lead.find({ businessId: req.user.businessId }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: leads.length,
      leads,
    });
  } catch (error) {
    console.error('Get leads error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new lead
// @route   POST /api/leads
// @access  Private
exports.createLead = async (req, res) => {
  try {
    const { name, phone, email, source, interest, status, notes } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ success: false, message: 'Please provide name and phone number' });
    }

    const lead = await Lead.create({
      businessId: req.user.businessId,
      name,
      phone,
      email: email || '',
      source: source || 'manual',
      interest: interest || '',
      status: status || 'new',
      notes: notes || '',
    });

    res.status(201).json({
      success: true,
      lead,
    });
  } catch (error) {
    console.error('Create lead error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update lead
// @route   PUT /api/leads/:id
// @access  Private
exports.updateLead = async (req, res) => {
  try {
    let lead = await Lead.findById(req.params.id);

    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    // Make sure user owns business
    if (lead.businessId.toString() !== req.user.businessId.toString()) {
      return res.status(401).json({ success: false, message: 'Not authorized to update this lead' });
    }

    lead = await Lead.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      lead,
    });
  } catch (error) {
    console.error('Update lead error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete lead
// @route   DELETE /api/leads/:id
// @access  Private
exports.deleteLead = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);

    if (!lead) {
      return res.status(404).json({ success: false, message: 'Lead not found' });
    }

    // Make sure user owns business
    if (lead.businessId.toString() !== req.user.businessId.toString()) {
      return res.status(401).json({ success: false, message: 'Not authorized to delete this lead' });
    }

    await Lead.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Lead deleted successfully',
    });
  } catch (error) {
    console.error('Delete lead error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Export leads to CSV
// @route   GET /api/leads/export/csv
// @access  Private
exports.exportLeadsCSV = async (req, res) => {
  try {
    const leads = await Lead.find({ businessId: req.user.businessId }).sort({ createdAt: -1 });

    // Header row
    let csv = 'Name,Phone,Email,Source,Interest,Status,Notes,Created At\n';

    // Data rows
    leads.forEach((lead) => {
      const escape = (val) => {
        if (val === undefined || val === null) return '';
        const str = String(val);
        if (str.includes(',') || str.includes('"') || str.includes('\n')) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      };

      csv += `${escape(lead.name)},${escape(lead.phone)},${escape(lead.email)},${escape(lead.source)},${escape(
        lead.interest
      )},${escape(lead.status)},${escape(lead.notes)},${escape(lead.createdAt.toISOString())}\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=leads.csv');
    res.status(200).send(csv);
  } catch (error) {
    console.error('Export CSV error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
