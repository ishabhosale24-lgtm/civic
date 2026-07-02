const express = require('express');
const router = express.Router();
const {
  createComplaint,
  getComplaints,
  getComplaintById,
  trackComplaint,
  toggleUpvote,
  updateStatus,
  assignOfficer,
} = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Public - no login needed
router.get('/track/:trackingId', trackComplaint);

// Everything below requires authentication
router.use(protect);

router.route('/').post(upload.array('images', 4), createComplaint).get(getComplaints);

router.get('/:id', getComplaintById);
router.put('/:id/upvote', toggleUpvote);
router.put(
  '/:id/status',
  authorize('officer', 'department_head', 'admin'),
  upload.array('images', 2),
  updateStatus
);
router.put('/:id/assign', authorize('department_head', 'admin'), assignOfficer);

module.exports = router;

