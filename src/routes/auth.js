const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Users } = require('../models/store');
const { authenticate, getJwtSecret } = require('../middleware/auth');
const { isValidEmail, isValidPassword } = require('../utils/validation');

const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Generate Token helper
function signToken(user) {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role, name: user.name },
    getJwtSecret(),
    { expiresIn: JWT_EXPIRES_IN }
  );
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, confirmPassword, preferredJobRole } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide name, email, and password.' });
    }

    if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80) {
      return res.status(400).json({ success: false, message: 'Name must be between 2 and 80 characters.' });
    }

    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || email.length > 254) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
    }

    if (!isValidPassword(password)) {
      return res.status(400).json({ success: false, message: 'Password must be between 10 and 128 characters.' });
    }

    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Passwords do not match.' });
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
    const { email, password } = req.body || {};

    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address.' });
    }

    if (typeof password !== 'string' || password.length > 128) {
      return res.status(400).json({ success: false, message: 'Password must not exceed 128 characters.' });
    }

    const cleanEmail = email.toLowerCase().trim();
    const user = await Users.findOne({ email: cleanEmail });

    if (!user || user.isDisabled) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const isMatch = user.passwordHash ? await bcrypt.compare(password, user.passwordHash) : false;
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

// Demo login is intentionally unavailable in production.
// In development it is opt-in and never grants an administrator account.
router.post('/demo-login', async (req, res) => {
  if (process.env.NODE_ENV === 'production' || process.env.DEMO_ACCOUNTS_ENABLED !== 'true') {
    return res.status(404).json({ success: false, message: 'Demo login is disabled.' });
  }

  try {
    const targetEmail = (process.env.DEMO_USER_EMAIL || '').toLowerCase();
    if (!targetEmail) {
      return res.status(404).json({ success: false, message: 'Demo account is not configured.' });
    }
    const user = await Users.findOne({ email: targetEmail });
    if (!user || user.role === 'Admin') {
      return res.status(404).json({ success: false, message: 'Demo account not found.' });
    }
    const token = signToken(user);
    const userSafe = { ...user };
    delete userSafe.passwordHash;
    return res.json({ success: true, message: 'Demo login successful.', token, user: userSafe });
  } catch (err) {
    console.error('Demo login error:', err);
    return res.status(500).json({ success: false, message: 'Server error during demo login.' });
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
