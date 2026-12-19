const jwt = require('jsonwebtoken');
const { Users } = require('../models/store');

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be configured in production.');
  }
  return 'local-development-only-change-me';
}

async function authenticate(req, res, next) {
  try {
    let token = null;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7);
    } else if (req.headers['x-auth-token']) {
      token = req.headers['x-auth-token'];
    }

    if (!token) {
      return res.status(401).json({ success: false, message: 'Authorization required. Please log in.' });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    const user = await Users.findById(decoded.id);
    if (!user || user.isDisabled) {
      return res.status(401).json({ success: false, message: 'User session expired or account unavailable.' });
    }

    req.user = user;
    return next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired authentication token.' });
  }
}

async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const decoded = jwt.verify(authHeader.slice(7), getJwtSecret());
      const user = await Users.findById(decoded.id);
      if (user && !user.isDisabled) req.user = user;
    }
  } catch (err) {
    // Optional authentication intentionally ignores invalid or expired tokens.
  }
  return next();
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'Admin') {
    return res.status(403).json({ success: false, message: 'Access denied: Administrator privileges required.' });
  }
  return next();
}

module.exports = { authenticate, optionalAuth, requireAdmin, getJwtSecret };
