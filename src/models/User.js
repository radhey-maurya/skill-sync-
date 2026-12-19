const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true
  },
  passwordHash: {
    type: String,
    required: [true, 'Password hash is required']
  },
  isDisabled: {
    type: Boolean,
    default: false
  },
  role: {
    type: String,
    enum: ['User', 'Admin'],
    default: 'User'
  },
  profile: {
    phone: { type: String, default: '' },
    college: { type: String, default: '' },
    degree: { type: String, default: '' },
    graduationYear: { type: String, default: '' },
    careerGoal: { type: String, default: '' },
    preferredJobRole: { type: String, default: 'Data Analyst' },
    preferredLocation: { type: String, default: 'Remote' },
    experience: { type: String, default: '' },
    projects: { type: Array, default: [] },
    certifications: { type: Array, default: [] }
  },
  skills: [{
    name: { type: String, required: true },
    level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
    source: { type: String, enum: ['resume', 'profile', 'verified'], default: 'profile' },
    verifiedAt: { type: Date }
  }],
  resume: {
    filename: { type: String },
    originalName: { type: String },
    path: { type: String },
    extractedData: {
      skills: [String],
      education: [String],
      experience: [String],
      projects: [String],
      certifications: [String]
    },
    uploadedAt: { type: Date }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('User', userSchema);
