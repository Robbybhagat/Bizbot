const Appointment = require('../models/Appointment');

// @desc    Get all appointments for business
// @route   GET /api/appointments
// @access  Private
exports.getAppointments = async (req, res) => {
  try {
    const query = { businessId: req.user.businessId };

    // Filter by status if provided
    if (req.query.status) {
      query.status = req.query.status;
    }

    // Filter by date (YYYY-MM-DD) if provided
    if (req.query.date) {
      const dateStr = req.query.date;
      const startDate = new Date(dateStr);
      startDate.setUTCHours(0, 0, 0, 0);
      
      const endDate = new Date(dateStr);
      endDate.setUTCHours(23, 59, 59, 999);
      
      query.dateTime = {
        $gte: startDate,
        $lte: endDate,
      };
    }

    const appointments = await Appointment.find(query).sort({ dateTime: 1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    console.error('Get appointments error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new appointment
// @route   POST /api/appointments
// @access  Private
exports.createAppointment = async (req, res) => {
  try {
    const { customerName, customerPhone, service, dateTime, status, notes } = req.body;

    if (!customerName || !customerPhone || !service || !dateTime) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    const appointment = await Appointment.create({
      businessId: req.user.businessId,
      customerName,
      customerPhone,
      service,
      dateTime,
      status: status || 'pending',
      notes: notes || '',
    });

    res.status(201).json({
      success: true,
      appointment,
    });
  } catch (error) {
    console.error('Create appointment error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update appointment
// @route   PUT /api/appointments/:id
// @access  Private
exports.updateAppointment = async (req, res) => {
  try {
    let appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    // Make sure user owns business
    if (appointment.businessId.toString() !== req.user.businessId.toString()) {
      return res.status(401).json({ success: false, message: 'Not authorized to update this appointment' });
    }

    appointment = await Appointment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      appointment,
    });
  } catch (error) {
    console.error('Update appointment error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete appointment
// @route   DELETE /api/appointments/:id
// @access  Private
exports.deleteAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    // Make sure user owns business
    if (appointment.businessId.toString() !== req.user.businessId.toString()) {
      return res.status(401).json({ success: false, message: 'Not authorized to delete this appointment' });
    }

    await Appointment.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Appointment deleted successfully',
    });
  } catch (error) {
    console.error('Delete appointment error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
