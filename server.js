require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const connectDB = require('./src/config/db');

// Route Imports
const authRoutes = require('./src/routes/auth');
const userRoutes = require('./src/routes/users');
const resumeRoutes = require('./src/routes/resume');
const jobRoutes = require('./src/routes/jobs');
const skillAnalysisRoutes = require('./src/routes/skillAnalysis');
const learningPlanRoutes = require('./src/routes/learningPlan');
const courseRoutes = require('./src/routes/courses');
const youtubeRoutes = require('./src/routes/youtube');
const applicationRoutes = require('./src/routes/applications');
const adminRoutes = require('./src/routes/admin');
const { router: testsRoutes } = require('./src/routes/tests');

const app = express();
const PORT = process.env.PORT || 5000;

// Database connection is awaited by the API gate below. This avoids
// serving requests before MongoDB is ready in serverless environments.

// Restrict cross-origin API access to explicitly trusted frontends.
const allowedOrigins = new Set(
  (process.env.CORS_ORIGINS || 'https://skill-sync-iota-nine.vercel.app')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean)
);
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(null, false);
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-auth-token'],
  credentials: true
}));

// Baseline security headers. Inline styles/scripts remain enabled for the
// current static frontend; unsafe-eval and wildcard sources are not allowed.
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https: blob:; font-src 'self' data:; connect-src 'self' https://www.googleapis.com; frame-src 'self' https://www.youtube.com https://youtube.com https://www.youtube-nocookie.com; media-src 'self' https: blob:; object-src 'none'; base-uri 'self'; frame-ancestors 'self';"
  );
  next();
});

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve Uploaded Files (Resumes) safely
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Serve Static Frontend Assets
app.use(express.static(path.join(__dirname, 'public')));

// Health check is intentionally available even when the database is not configured.
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'SkillSync API',
    database: require('mongoose').connection.readyState === 1 ? 'connected' : 'not-connected',
    timestamp: new Date().toISOString()
  });
});

// Ensure MongoDB Atlas is connected before any API route reads or writes data.
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    return next();
  } catch (error) {
    console.error('[SkillSync] Database unavailable:', error.message);
    return res.status(503).json({
      success: false,
      message: 'The service is temporarily unavailable because the database is not connected.'
    });
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/skill-analysis', skillAnalysisRoutes);
app.use('/api/learning-plan', learningPlanRoutes);
app.use('/api/learning-progress', learningPlanRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/youtube', youtubeRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/tests', testsRoutes);

// Single-page navigation fallback for frontend routing
app.get('*', (req, res) => {
  // If it's an API route that didn't match, return 404 JSON
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ success: false, message: 'API route not found' });
  }
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err.stack);
  res.status(500).json({
    success: false,
    message: process.env.NODE_ENV === 'production' ? 'Internal server error occurred.' : (err.message || 'Internal server error occurred.')
  });
});



module.exports = app;
