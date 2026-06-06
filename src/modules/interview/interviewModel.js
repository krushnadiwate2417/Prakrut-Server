const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema({
  organizationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: [true, 'Organization ID is required'],
    index: true,
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
  },
  description: { type: String, trim: true },
  role: {
    type: String,
    required: [true, 'Role is required'],
    trim: true,
  },

  // Scheduling
  scheduledAt: { type: Date },
  duration:    { type: Number, default: 30, min: 5, max: 180 },
  expiresAt:   { type: Date },

  // Access control
  accessType: {
    type: String,
    enum: ['public', 'private', 'practice'],
    default: 'private',
  },
  accessCode: { type: String },

  // Questions embedded for performance
  questions: [{
    questionText:   { type: String, required: true },
    type:           { type: String, enum: ['technical', 'behavioral', 'coding', 'hr'], default: 'technical' },
    difficulty:     { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    expectedTopics: [String],
  }],

  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Interview', interviewSchema);
