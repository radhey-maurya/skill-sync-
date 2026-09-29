const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  id: { type: String, required: true },
  text: { type: String, required: true },
  skill: { type: String, required: true },
  topic: { type: String, required: true },
  completed: { type: Boolean, default: false },
  videoId: { type: String },
  videoTitle: { type: String },
  videoUrl: { type: String },
  courseUrl: { type: String }
});

const weekSchema = new mongoose.Schema({
  weekNumber: { type: Number, required: true },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  tasks: [taskSchema]
});

const dailyTaskSchema = new mongoose.Schema({
  dayNumber: { type: Number, required: true },
  title: { type: String, required: true },
  learn: { type: String, required: true },
  watch: { type: String, default: 'YouTube Learning Video' },
  practice: { type: String, default: 'Hands-on Exercise' },
  skill: { type: String, required: true },
  topic: { type: String, required: true },
  status: {
    type: String,
    enum: ['Not Started', 'In Progress', 'Completed'],
    default: 'Not Started'
  },
  videoId: { type: String },
  videoUrl: { type: String }
});

const learningPlanSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  targetJob: {
    type: String,
    required: true
  },
  targetJobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job'
  },
  missingSkills: {
    type: [String],
    required: true,
    default: []
  },
  timeframe: {
    type: String,
    enum: ['1 Week', '2 Weeks', '1 Month', '3 Months', '6 Months'],
    default: '1 Month'
  },
  weeks: [weekSchema],
  dailyTasks: [dailyTaskSchema],
  progress: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('LearningPlan', learningPlanSchema);
