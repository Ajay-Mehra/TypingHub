const jwt = require('jsonwebtoken');
const User = require('../models/User');
const UserSession = require('../models/UserSession');
const config = require('../config');

const userAuthMiddleware = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];

    // config.ACCESS_TOKEN_SECRET is validated at boot in config.js, so it is
    // always present. The old fallback chain could silently verify against
    // JWT_SECRET, accepting tokens signed with a different (legacy) key.
    const decoded = jwt.verify(token, config.ACCESS_TOKEN_SECRET);

    // Admin tokens are signed with the same secret; the role claim is what
    // keeps the two realms apart.
    if (decoded.role === 'super_admin' || decoded.role === 'sub_admin') {
      return res.status(403).json({ message: 'Administrator tokens cannot be used on user endpoints.' });
    }

    // Support tokens signed with either { id } or { userId }
    const decodedUserId = decoded.id || decoded.userId;
    if (!decodedUserId) {
      return res.status(401).json({ message: 'Invalid token payload' });
    }

    // Check if user exists
    const user = await User.findById(decodedUserId).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    // Check if this specific session token is active in the database
    const sessionExists = await UserSession.findOne({ userId: decodedUserId, token });
    if (!sessionExists) {
      return res.status(401).json({ message: 'Session expired or logged out from another device' });
    }

    // Token revocation via tokenVersion
    const userTokenVersion = user.tokenVersion || 0;
    const tokenTokenVersion = decoded.tokenVersion || 0;
    if (userTokenVersion !== tokenTokenVersion) {
      return res.status(401).json({ message: 'Token revoked' });
    }

    // Add user to request object
    req.user = user;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error.message);
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Invalid token' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired' });
    }
    if (error.name === 'CastError') {
      return res.status(401).json({ message: 'Invalid token payload format' });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = userAuthMiddleware;