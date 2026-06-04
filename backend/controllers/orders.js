const Order = require('../models/Order');

// @desc    Get all orders for business
// @route   GET /api/orders
// @access  Private
exports.getOrders = async (req, res) => {
  try {
    const orders = await Order.find({ businessId: req.user.businessId }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
exports.createOrder = async (req, res) => {
  try {
    const { customerName, customerPhone, items, status } = req.body;

    if (!customerName || !customerPhone || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Please provide customer details and items' });
    }

    // Calculate total
    let total = 0;
    const formattedItems = items.map(item => {
      if (!item.name || !item.price) {
        throw new Error('Each item must have a name and price');
      }
      const qty = item.qty || 1;
      total += qty * item.price;
      return {
        name: item.name,
        qty,
        price: item.price,
      };
    });

    const order = await Order.create({
      businessId: req.user.businessId,
      customerName,
      customerPhone,
      items: formattedItems,
      total,
      status: status || 'received',
    });

    res.status(201).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['received', 'preparing', 'ready', 'delivered'];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid status' });
    }

    let order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Make sure user owns business
    if (order.businessId.toString() !== req.user.businessId.toString()) {
      return res.status(401).json({ success: false, message: 'Not authorized to update this order' });
    }

    order.status = status;
    await order.save();

    res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete order
// @route   DELETE /api/orders/:id
// @access  Private
exports.deleteOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Make sure user owns business
    if (order.businessId.toString() !== req.user.businessId.toString()) {
      return res.status(401).json({ success: false, message: 'Not authorized to delete this order' });
    }

    await Order.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Order deleted successfully',
    });
  } catch (error) {
    console.error('Delete order error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
