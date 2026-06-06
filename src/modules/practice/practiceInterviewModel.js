const mongoose = require('mongoose');

const practiceInterviewSchema = new mongoose.Schema({
  role: {
    type: String,
    required: [true, 'Role is required'],
    unique: true,
    trim: true,
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
  },
  questions: [{
    questionText: { type: String, required: true },
    type: { type: String, enum: ['technical', 'behavioral', 'coding', 'hr'], default: 'technical' },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    expectedTopics: [String],
    _id: false
  }]
}, { timestamps: true });

// Export exactly under the name practiceInterviews
module.exports = mongoose.model('practiceInterviews', practiceInterviewSchema);
