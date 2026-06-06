const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  interviewId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Interview',
    required: true,
    index: true,
  },
  candidateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Candidate',
    required: true,
    index: true,
  },
  organizationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Organization',
    required: true,
    index: true,
  },

  // Answers
  answers: [{
    questionIndex: Number,
    questionText:  String,
    answerText:    String,
    _id: false,
  }],

  // AI Evaluation (populated after evaluation)
  evaluation: {
    overallScore:       { type: Number, min: 0, max: 100 },
    technicalScore:     { type: Number, min: 0, max: 100 },
    communicationScore: { type: Number, min: 0, max: 100 },
    confidenceScore:    { type: Number, min: 0, max: 100 },
    strengths:          [String],
    weaknesses:         [String],
    recommendation:     { type: String, enum: ['Strong Hire', 'Hire', 'Hold', 'Reject'] },
    perQuestion: [{
      questionIndex:     Number,
      score:             Number,
      feedback:          String,
      keyTopicsCovered:  [String],
      keyTopicsMissed:   [String],
      _id: false,
    }],
    evaluatedAt: Date,
    modelUsed:   String,
  },

  status: {
    type: String,
    enum: ['in_progress', 'submitted', 'evaluated'],
    default: 'in_progress',
    index: true,
  },
  submittedAt: Date,
}, { timestamps: true });

// Allow multiple submissions per candidate/interview
submissionSchema.index({ interviewId: 1, candidateId: 1 });

module.exports = mongoose.model('Submission', submissionSchema);
