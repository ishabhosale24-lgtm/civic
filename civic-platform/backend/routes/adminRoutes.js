const express = require('express');
const router = express.Router();
const {
  getWardStats,
  getResolutionTimeStats,
  getSummary,
  createStaff,
  listOfficers,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin', 'department_head'));

router.get('/stats/wards', getWardStats);
router.get('/stats/resolution-time', getResolutionTimeStats);
router.get('/stats/summary', getSummary);
router.get('/officers', listOfficers);
router.post('/staff', authorize('admin'), createStaff);

module.exports = router;



