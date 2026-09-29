const mongoose = require('mongoose');

const savedVideoSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  videoId: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  channel: {
    type: String,
    default: ''
  },
  thumbnail: {
    type: String,
    default: ''
  },
  skill: {
    type: String,
    required: true
  },
  topic: {
    type: String,
    default: ''
  },
  duration: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['Saved', 'Started', 'Completed'],
    default: 'Saved'
  },
  addedDate: {
    type: Date,
    default: Date.now
  },
  completedDate: {
    type: Date
  },
  learningPlanId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LearningPlan'
  }
});

module.exports = mongoose.model('SavedVideo', savedVideoSchema);
