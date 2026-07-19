const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const User = require('../models/User');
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

const verifyUser = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ 
        success: false,
        message: 'Access denied. No token provided.' 
      });
    }

    const decoded = jwt.verify(token, config.ACCESS_TOKEN_SECRET);
    const user = await User.findById(decoded.id || decoded.userId);
    
    if (!user) {
      return res.status(401).json({ 
        success: false,
        message: 'Invalid token.' 
      });
    }

    const userTokenVersion = user.tokenVersion || 0;
    const tokenTokenVersion = decoded.tokenVersion || 0;
    if (userTokenVersion !== tokenTokenVersion) {
      return res.status(401).json({ 
        success: false,
        message: 'Token revoked.' 
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('User auth middleware error:', error);
    res.status(401).json({ 
      success: false,
      message: 'Invalid token.' 
    });
  }
};

const verifySuperAdmin = async (req, res, next) => {
  verifyAdmin(req, res, () => {
    if (req.admin && req.admin.role === 'super_admin') {
      return next();
    }
    return res.status(403).json({ message: 'Access denied. Super Administrator privileges required.' });
  });
};

module.exports = { 
  verifyAdmin,
  verifyUser,
  verifySuperAdmin,
  requireAuth: verifyAdmin,
  requireAdmin: verifyAdmin
}; 