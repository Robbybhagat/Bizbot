const express = require('express');
const router = express.Router();
const {
  getOrders,
  createOrder,
  updateOrderStatus,
  deleteOrder,
} = require('../controllers/orders');
const { protect } = require('../middleware/auth');

router.use(protect); // Protect all routes in this file

router.route('/')
  .get(getOrders)
  .post(createOrder);

router.route('/:id/status')
  .put(updateOrderStatus);

router.route('/:id')
  .delete(deleteOrder);

module.exports = router;
