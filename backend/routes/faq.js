const express = require('express');
const router = express.Router();
const {
  getFAQs,
  createFAQ,
  updateFAQ,
  deleteFAQ,
} = require('../controllers/faq');
const { protect } = require('../middleware/auth');

router.use(protect); // Protect all routes

router.route('/')
  .get(getFAQs)
  .post(createFAQ);

router.route('/:id')
  .put(updateFAQ)
  .delete(deleteFAQ);

module.exports = router;
