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

// Connect to Database
connectDB();

// Global Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-auth-token']
}));

// Permissive CSP allowing YouTube embeds and educational asset images
app.use((req, res, next) => {
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self' 'unsafe-inline' 'unsafe-eval' *; frame-src 'self' https://www.youtube.com https://youtube.com https://*.youtube.com; img-src 'self' data: https: blob:; media-src 'self' https: blob:;"
  );
  next();
});

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve Uploaded Files (Resumes) safely
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Serve Static Frontend Assets
app.use(express.static(path.join(__dirname, 'public')));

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

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'SkillSync API',
    timestamp: new Date().toISOString()
  });
});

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
    message: err.message || 'Internal server error occurred.'
  });
});

const server = app.listen(PORT, () => {
  console.log(`===============================================`);
  console.log(`  SKILLSYNC PLATFORM IS LIVE ON PORT ${PORT}`);
  console.log(`  Web URL:   http://localhost:${PORT}`);
  console.log(`  API URL:   http://localhost:${PORT}/api/health`);
  console.log(`===============================================`);
});

module.exports = { app, server };
