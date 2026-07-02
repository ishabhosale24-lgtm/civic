const asyncHandler = require('express-async-handler');
const Complaint = require('../models/Complaint');
const User = require('../models/User');

// @desc    Ward-wise complaint statistics
// @route   GET /api/admin/stats/wards
const getWardStats = asyncHandler(async (req, res) => {
  const stats = await Complaint.aggregate([
    {
      $group: {
        _id: '$ward',
        total: { $sum: 1 },
        resolved: { $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] } },
        pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
        inProgress: { $sum: { $cond: [{ $eq: ['$status', 'in_progress'] }, 1, 0] } },
      },
    },
    { $sort: { total: -1 } },
  ]);
  res.json(stats);
});

// @desc    Average resolution time overall + by category
// @route   GET /api/admin/stats/resolution-time
const getResolutionTimeStats = asyncHandler(async (req, res) => {
  const resolved = await Complaint.aggregate([
    { $match: { status: 'resolved', resolvedAt: { $exists: true } } },
    {
      $project: {
        category: 1,
        ward: 1,
        resolutionHours: {
          $divide: [{ $subtract: ['$resolvedAt', '$createdAt'] }, 1000 * 60 * 60],
        },
      },
    },
    {
      $group: {
        _id: '$category',
        avgResolutionHours: { $avg: '$resolutionHours' },
        count: { $sum: 1 },
      },
    },
    { $sort: { avgResolutionHours: 1 } },
  ]);

  const overallAvg = await Complaint.aggregate([
    { $match: { status: 'resolved', resolvedAt: { $exists: true } } },
    {
      $project: {
        resolutionHours: { $divide: [{ $subtract: ['$resolvedAt', '$createdAt'] }, 1000 * 60 * 60] },
      },
    },
    { $group: { _id: null, avg: { $avg: '$resolutionHours' } } },
  ]);

  res.json({
    byCategory: resolved,
    overallAvgHours: overallAvg[0]?.avg || 0,
  });
});

// @desc    Dashboard summary (top-level counts for admin landing page)
// @route   GET /api/admin/stats/summary
const getSummary = asyncHandler(async (req, res) => {
  const [total, pending, inProgress, resolved, todayCount] = await Promise.all([
    Complaint.countDocuments(),
    Complaint.countDocuments({ status: 'pending' }),
    Complaint.countDocuments({ status: 'in_progress' }),
    Complaint.countDocuments({ status: 'resolved' }),
    Complaint.countDocuments({ createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) } }),
  ]);
  res.json({ total, pending, inProgress, resolved, todayCount });
});

// @desc    Admin creates an officer/department_head account
// @route   POST /api/admin/staff
const createStaff = asyncHandler(async (req, res) => {
  const { name, email, password, role, department, ward } = req.body;
  if (!['officer', 'department_head'].includes(role)) {
    res.status(400);
    throw new Error('Role must be officer or department_head');
  }
  const exists = await User.findOne({ email });
  if (exists) {
    res.status(400);
    throw new Error('A user with this email already exists');
  }
  const staff = await User.create({ name, email, password, role, department, ward });
  res.status(201).json({ _id: staff._id, name: staff.name, email: staff.email, role: staff.role });
});

// @desc    List all officers (for assignment dropdown)
// @route   GET /api/admin/officers
const listOfficers = asyncHandler(async (req, res) => {
  const filter = { role: 'officer' };
  if (req.query.department) filter.department = req.query.department;
  const officers = await User.find(filter).select('name email department ward');
  res.json(officers);
});

module.exports = {
  getWardStats,
  getResolutionTimeStats,
  getSummary,
  createStaff,
  listOfficers,
};


