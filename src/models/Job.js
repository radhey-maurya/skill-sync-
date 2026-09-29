const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  company: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    type: String,
    required: true
  },
  workplaceType: {
    type: String,
    enum: ['Remote', 'Hybrid', 'On-site'],
    default: 'Remote'
  },
  jobType: {
    type: String,
    enum: ['Full-time', 'Part-time', 'Contract', 'Internship'],
    default: 'Full-time'
  },
  experience: {
    type: String,
    default: '1-3 years'
  },
  salary: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    required: true
  },
  responsibilities: {
    type: [String],
    default: []
  },
  requiredSkills: {
    type: [String],
    required: true,
    default: []
  },
  preferredSkills: {
    type: [String],
    default: []
  },
  applicationUrl: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['Active', 'Draft', 'Closed'],
    default: 'Active'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Job', jobSchema);
