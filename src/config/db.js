const { seedDefaultData } = require('../models/store');

async function connectDB() {
  console.log('✓ SkillSync running in standalone local mode (MongoDB disconnected).');
  console.log('✓ Built-in persistent local database store active.');
  console.log('  All Auth, Jobs, Skills, Resumes, Roadmaps, Tests & YouTube features work locally.');
  await seedDefaultData();
}

module.exports = connectDB;
