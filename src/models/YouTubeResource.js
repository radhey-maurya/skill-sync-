const mongoose = require('mongoose');

const youTubeResourceSchema = new mongoose.Schema({
  videoId: {
    type: String,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  channel: {
    type: String,
    required: true
  },
  skill: {
    type: String,
    required: true,
    index: true
  },
  topic: {
    type: String,
    required: true
  },
  level: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner'
  },
  duration: {
    type: String,
    default: '15:00'
  },
  thumbnail: {
    type: String,
    required: true
  },
  url: {
    type: String
  },
  description: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Auto-fill url if missing
youTubeResourceSchema.pre('save', function(next) {
  if (!this.url && this.videoId) {
    this.url = `https://www.youtube.com/watch?v=${this.videoId}`;
  }
  next();
});

module.exports = mongoose.model('YouTubeResource', youTubeResourceSchema);
