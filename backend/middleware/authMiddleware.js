const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const config = require('../config');

const verifyAdmin = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'Access denied. No token provided.' });
    }

    const decoded = jwt.verify(token, config.ACCESS_TOKEN_SECRET);
    const admin = await Admin.findById(decoded.id);
    
    if (!admin) {
      return res.status(401).json({ message: 'Invalid token.' });
    }
    const adminTokenVersion = admin.tokenVersion || 0;
    const tokenTokenVersion = decoded.tokenVersion || 0;
    if (adminTokenVersion !== tokenTokenVersion) {
      return res.status(401).json({ message: 'Token revoked.' });
    }

    req.admin = admin;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(401).json({ message: 'Invalid token.' });
  }
};

module.exports = { 
  verifyAdmin,
  requireAuth: verifyAdmin,
  requireAdmin: verifyAdmin
}; 