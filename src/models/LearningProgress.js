const mongoose = require('mongoose');

const learningProgressSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  skillName: {
    type: String,
    required: true
  },
  completedTopics: {
    type: [String],
    default: []
  },
  completedVideos: {
    type: [String],
    default: []
  },
  totalTopics: {
    type: Number,
    default: 5
  },
  progressPercentage: {
    type: Number,
    default: 0
  },
  isCompleted: {
    type: Boolean,
    default: false
  },
  verifiedInSkillMatch: {
    type: Boolean,
    default: false
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('LearningProgress', learningProgressSchema);
