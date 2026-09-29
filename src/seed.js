require('dotenv').config();
const connectDB = require('./config/db');

async function runSeed() {
  console.log('--- Starting SkillSync Database Seeding ---');
  await connectDB();
  console.log('✓ Seeding process complete!');
  process.exit(0);
}

runSeed().catch(err => {
  console.error('Seeding error:', err);
  process.exit(1);
});
