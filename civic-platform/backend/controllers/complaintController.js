const asyncHandler = require('express-async-handler');
const Complaint = require('../models/Complaint');
const { uploadMultipleToCloudinary } = require('../utils/cloudinaryUpload');
const { categorizeImage } = require('../utils/aiService');

// @desc    Citizen creates a new complaint
// @route   POST /api/complaints
// @access  Private (citizen)
const createComplaint = asyncHandler(async (req, res) => {
  const { title, description, category, lat, lng, address, ward, department } = req.body;

  if (!title || !description || !category || !lat || !lng) {
    res.status(400);
    throw new Error('Title, description, category and location are required');
  }

  // 1. Upload images to Cloudinary
  let imageUrls = [];
  if (req.files && req.files.length > 0) {
    imageUrls = await uploadMultipleToCloudinary(req.files, 'civic-platform/complaints');
  }

  const complaintData = {
    title,
    description,
    category,
    address,
    ward,
    department: department || 'general',
    location: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
    images: imageUrls,
    reportedBy: req.user._id,
    statusHistory: [{ status: 'pending', changedBy: req.user._id, note: 'Complaint filed' }],
  };

  // 2. AI: categorize image + predict urgency (best-effort, non-blocking on failure)
  if (imageUrls.length > 0) {
    const aiResult = await categorizeImage(imageUrls[0], description);
    complaintData.aiCategory = aiResult.aiCategory;
    complaintData.aiConfidence = aiResult.aiConfidence;
    complaintData.aiUrgency = aiResult.aiUrgency;
  }

  const complaint = await Complaint.create(complaintData);

  const populated = await complaint.populate('reportedBy', 'name email');

  // Emit real-time event so officer/admin dashboards update live
  req.io?.emit('complaint:new', populated);

  res.status(201).json(populated);
});

// @desc    Get complaints (filterable) - used by citizen feed, officer dashboard, admin
// @route   GET /api/complaints
// @access  Private
const getComplaints = asyncHandler(async (req, res) => {
  const { status, category, ward, department, sortBy, mine, page = 1, limit = 20 } = req.query;

  const filter = {};
  if (status) filter.status = status;
  if (category) filter.category = category;
  if (ward) filter.ward = ward;
  if (department) filter.department = department;
  if (mine === 'true') filter.reportedBy = req.user._id;

  // Officers only see complaints in their own department by default
  if (req.user.role === 'officer' && !department) {
    filter.department = req.user.department;
  }

  let sort = { createdAt: -1 };
  if (sortBy === 'upvotes') sort = { upvoteCount: -1, createdAt: -1 };
  if (sortBy === 'oldest') sort = { createdAt: 1 };

  const skip = (Number(page) - 1) * Number(limit);

  const complaints = await Complaint.aggregate([
    { $match: filter },
    { $addFields: { upvoteCount: { $size: '$upvotes' } } },
    { $sort: sort },
    { $skip: skip },
    { $limit: Number(limit) },
  ]);

  await Complaint.populate(complaints, [
    { path: 'reportedBy', select: 'name' },
    { path: 'assignedTo', select: 'name' },
  ]);

  const total = await Complaint.countDocuments(filter);

  res.json({ complaints, total, page: Number(page), pages: Math.ceil(total / limit) });
});

// @desc    Get single complaint by ID
// @route   GET /api/complaints/:id
const getComplaintById = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id)
    .populate('reportedBy', 'name')
    .populate('assignedTo', 'name')
    .populate('statusHistory.changedBy', 'name role');

  if (!complaint) {
    res.status(404);
    throw new Error('Complaint not found');
  }
  res.json(complaint);
});

// @desc    Public tracking by trackingId - no auth needed
// @route   GET /api/complaints/track/:trackingId
const trackComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findOne({ trackingId: req.params.trackingId }).select(
    'title category status statusHistory trackingId createdAt resolvedAt ward'
  );
  if (!complaint) {
    res.status(404);
    throw new Error('No complaint found with this tracking ID');
  }
  res.json(complaint);
});

// @desc    Upvote / un-upvote a complaint
// @route   PUT /api/complaints/:id/upvote
const toggleUpvote = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) {
    res.status(404);
    throw new Error('Complaint not found');
  }

  const alreadyUpvoted = complaint.upvotes.some((u) => u.toString() === req.user._id.toString());
  if (alreadyUpvoted) {
    complaint.upvotes.pull(req.user._id);
  } else {
    complaint.upvotes.push(req.user._id);
  }
  await complaint.save();

  res.json({ upvoteCount: complaint.upvotes.length, upvoted: !alreadyUpvoted });
});

// @desc    Officer/Admin updates status of a complaint
// @route   PUT /api/complaints/:id/status
// @access  Private (officer, department_head, admin)
const updateStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const validStatuses = ['pending', 'acknowledged', 'in_progress', 'resolved', 'rejected'];
  if (!validStatuses.includes(status)) {
    res.status(400);
    throw new Error('Invalid status value');
  }

  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) {
    res.status(404);
    throw new Error('Complaint not found');
  }

  let resolutionPhotoUrl;
  if (req.files && req.files.length > 0) {
    const urls = await uploadMultipleToCloudinary(req.files, 'civic-platform/resolutions');
    complaint.resolutionPhotos.push(...urls);
    resolutionPhotoUrl = urls[0];
  }

  complaint.status = status;
  complaint.statusHistory.push({
    status,
    changedBy: req.user._id,
    note,
    photo: resolutionPhotoUrl,
  });
  if (status === 'resolved') complaint.resolvedAt = new Date();

  await complaint.save();

  const populated = await complaint.populate('reportedBy', 'name email');
  req.io?.emit('complaint:updated', populated);

  res.json(populated);
});

// @desc    Assign a complaint to a specific officer
// @route   PUT /api/complaints/:id/assign
// @access  Private (department_head, admin)
const assignOfficer = asyncHandler(async (req, res) => {
  const { officerId } = req.body;
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) {
    res.status(404);
    throw new Error('Complaint not found');
  }

  complaint.assignedTo = officerId;
  if (complaint.status === 'pending') {
    complaint.status = 'acknowledged';
    complaint.statusHistory.push({
      status: 'acknowledged',
      changedBy: req.user._id,
      note: 'Assigned to officer',
    });
  }
  await complaint.save();

  const populated = await complaint.populate('assignedTo', 'name');
  res.json(populated);
});

module.exports = {
  createComplaint,
  getComplaints,
  getComplaintById,
  trackComplaint,
  toggleUpvote,
  updateStatus,
  assignOfficer,
};

