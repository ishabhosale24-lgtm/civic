const mongoose = require('mongoose');

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['pending', 'acknowledged', 'in_progress', 'resolved', 'rejected'],
      required: true,
    },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    note: { type: String, trim: true },
    photo: { type: String }, // completion/progress photo URL
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const complaintSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 1000 },

    category: {
      type: String,
      enum: ['pothole', 'streetlight', 'garbage', 'water_leak', 'illegal_dumping', 'other'],
      required: true,
    },
    // AI-predicted category from the uploaded image (may differ from citizen's selection)
    aiCategory: { type: String },
    aiConfidence: { type: Number, min: 0, max: 1 },
    aiUrgency: { type: String, enum: ['low', 'medium', 'high'] },

    status: {
      type: String,
      enum: ['pending', 'acknowledged', 'in_progress', 'resolved', 'rejected'],
      default: 'pending',
    },
    statusHistory: [statusHistorySchema],

    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true }, // [lng, lat]
    },
    address: { type: String, trim: true },
    ward: { type: String, trim: true, index: true },

    images: [{ type: String }], // Cloudinary URLs
    resolutionPhotos: [{ type: String }],

    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    department: {
      type: String,
      enum: ['roads', 'sanitation', 'electricity', 'water', 'general'],
      default: 'general',
    },

    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],


    // Public tracking (no-login tracking)
    trackingId: { type: String, unique: true, index: true },

    resolvedAt: { type: Date },
  },
  { timestamps: true }
);

complaintSchema.index({ location: '2dsphere' });
complaintSchema.index({ title: 'text', description: 'text' });

// Generate a short human-friendly tracking ID before saving
complaintSchema.pre('save', function (next) {
  if (!this.trackingId) {
    this.trackingId = 'CIV-' + Math.random().toString(36).substring(2, 9).toUpperCase();
  }
  next();
});

module.exports = mongoose.model('Complaint', complaintSchema);

