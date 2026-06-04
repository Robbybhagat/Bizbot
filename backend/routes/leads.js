const express = require('express');
const router = express.Router();
const {
  getLeads,
  createLead,
  updateLead,
  deleteLead,
  exportLeadsCSV,
} = require('../controllers/leads');
const { protect } = require('../middleware/auth');

router.use(protect); // Protect all routes

router.route('/')
  .get(getLeads)
  .post(createLead);

router.route('/export/csv')
  .get(exportLeadsCSV);

router.route('/:id')
  .put(updateLead)
  .delete(deleteLead);

module.exports = router;
