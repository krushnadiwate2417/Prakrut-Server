const mongoose = require('mongoose');

const invitationSchema = new mongoose.Schema({
  interviewId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Interview',
    required: true,
    index: true,
  },
  candidateEmail: {
    type: String,
    required: true,
    lowercase: true,
  },
  inviteToken: {
    type: String,
    required: true,
    unique: true,
  },
  status: {
    type: String,
    enum: ['pending', 'started', 'completed', 'expired'],
    default: 'pending',
  },
  expiresAt: { type: Date },
}, { timestamps: true });

invitationSchema.index({ interviewId: 1, candidateEmail: 1 }, { unique: true });

module.exports = mongoose.model('Invitation', invitationSchema);
