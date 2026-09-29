const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Users } = require('../models/store');
const { authenticate } = require('../middleware/auth');

const JWT_SECRET = process.env.JWT_SECRET || 'skillsync_super_secret_jwt_key_2026_secure';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Generate Token helper
function signToken(user) {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, confirmPassword, preferredJobRole } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide name, email, and password.' });
    }

    if (confirmPassword && password !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Passwords do not match.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const cleanEmail = email.toLowerCase().trim();
    const existing = await Users.findOne({ email: cleanEmail });
    if (existing) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const newUser = await Users.create({
      name: name.trim(),
      email: cleanEmail,
      passwordHash,
      role: 'User',
      profile: {
        preferredJobRole: preferredJobRole || 'Data Analyst',
        preferredLocation: 'Remote',
        experience: '',
        projects: [],
        certifications: []
      },
      skills: []
    });

    const token = signToken(newUser);
    const userSafe = { ...newUser };
    delete userSafe.passwordHash;

    res.status(201).json({
      success: true,
      message: 'Account registered successfully.',
      token,
      user: userSafe
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ success: false, message: 'Server error during registration.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const cleanEmail = email.toLowerCase().trim();
    const user = await Users.findOne({ email: cleanEmail });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const token = signToken(user);
    const userSafe = { ...user };
    delete userSafe.passwordHash;

    res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: userSafe
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Server error during login.' });
  }
});

// POST /api/auth/demo-login
router.post('/demo-login', async (req, res) => {
  try {
    const isRoleAdmin = req.body?.role === 'admin' || req.query?.role === 'admin';
    const targetEmail = isRoleAdmin
      ? (process.env.DEMO_ADMIN_EMAIL || 'admin@skillsync.com').toLowerCase()
      : (process.env.DEMO_USER_EMAIL || 'demo@skillsync.com').toLowerCase();

    let user = await Users.findOne({ email: targetEmail });
    if (!user) {
      const allUsers = await Users.find({});
      user = allUsers.find(u => (isRoleAdmin ? u.role === 'Admin' : u.role !== 'Admin')) || allUsers[0];
    }

    if (!user) {
      return res.status(404).json({ success: false, message: 'Demo account not found.' });
    }

    const token = signToken(user);
    const userSafe = { ...user };
    delete userSafe.passwordHash;

    res.json({
      success: true,
      message: `Demo login successful (${user.role}).`,
      token,
      user: userSafe
    });
  } catch (err) {
    console.error('Demo login error:', err);
    res.status(500).json({ success: false, message: 'Server error during demo login.' });
  }
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  res.json({ success: true, message: 'Logged out successfully.' });
});

// GET /api/auth/me
router.get('/me', authenticate, (req, res) => {
  const userSafe = { ...req.user };
  delete userSafe.passwordHash;
  res.json({ success: true, user: userSafe });
});

module.exports = router;
