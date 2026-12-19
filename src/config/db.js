const mongoose = require('mongoose');
const { seedDefaultData } = require('../models/store');

let connectionPromise;

async function connectDB() {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (connectionPromise) return connectionPromise;

  const uri = process.env.MONGODB_URI;
  const isProduction = process.env.NODE_ENV === 'production';

  if (!uri) {
    if (isProduction) {
      throw new Error('MONGODB_URI is required in production. Configure it in Vercel before deployment.');
    }
    console.warn('[SkillSync] MONGODB_URI is not set. Using local development storage.');
    await seedDefaultData();
    return null;
  }

  connectionPromise = (async () => {
    try {
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 10000,
        maxPoolSize: 10,
        minPoolSize: 0
      });
      process.env.ENABLE_MONGODB = 'true';
      console.log('[SkillSync] Connected to MongoDB.');
      await seedDefaultData();
      return mongoose.connection;
    } catch (error) {
      connectionPromise = null;
      console.error('[SkillSync] MongoDB connection failed:', error.message);
      throw error;
    }
  })();

  return connectionPromise;
}

module.exports = connectDB;
