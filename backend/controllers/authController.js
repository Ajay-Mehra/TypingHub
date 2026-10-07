const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const User = require('../models/User');
const crypto = require('crypto');
const { publicError } = require('../utils/safeError');
const { publicAdminIdentity } = require('../constants/adminDepartments');
const {
  hashPassword,
  comparePassword,
  generateTokens,
  hashRefreshToken,
  setCookies,
  clearAuthCookies,
  formatAuthResponse,
  formatErrorResponse,
  sendResetEmail,
  sendPasswordChangedEmail,
  generateResetToken
} = require('../utils/authUtils');

/**
 * Reset tokens are stored as SHA-256 hashes: the raw token only ever exists in
 * the email we send, so a database read cannot be replayed to seize an account.
 */
const hashResetToken = (token) => crypto.createHash('sha256').update(String(token || '')).digest('hex');

// Register a new admin
const register = async (req, res) => {
  try {
    const { name, email, phone, address, aadharNumber, password } = req.body;
    const aadharImage = req.file;

    // Validate required fields
    if (!name || !email || !phone || !address || !aadharNumber || !password) {
      return res.status(400).json(formatErrorResponse('All fields are required'));
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json(formatErrorResponse('Invalid email format'));
    }

    // Validate password strength. Administrator accounts hold Aadhaar data and
    // full order/PII access, so 6 characters was far too weak.
    if (String(password).length < 10) {
      return res.status(400).json(formatErrorResponse('Password must be at least 10 characters long'));
    }

    // Validate phone number
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(phone)) {
      return res.status(400).json(formatErrorResponse('Invalid phone number format'));
    }

    // Validate Aadhar number
    if (!/^\d{12}$/.test(aadharNumber)) {
      return res.status(400).json(formatErrorResponse('Aadhar number must be 12 digits'));
    }

    // Check if admin already exists
    const normalisedEmail = String(email).toLowerCase().trim();
    const existingAdmin = await Admin.findOne({
      $or: [{ email: normalisedEmail }, { aadharNumber }]
    }).select('+aadharNumber');

    if (existingAdmin) {
      return res.status(400).json(formatErrorResponse(
        existingAdmin.email === normalisedEmail ? 
        'Admin with this email already exists' : 
        'Admin with this Aadhar number already exists'
      ));
    }

    // Validate Aadhar image
    if (!aadharImage) {
      return res.status(400).json(formatErrorResponse('Aadhar card image is required'));
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create new admin
    const newAdmin = new Admin({
      name,
      email: normalisedEmail,
      phone,
      address,
      aadharNumber,
      aadharImage: aadharImage.filename,
      password: hashedPassword,
      isApproved: false,
      registrationDate: new Date()
    });

    await newAdmin.save();

    res.status(201).json({
      success: true,
      message: 'Registration successful. Please wait for admin approval.',
      admin: {
        name: newAdmin.name,
        email: newAdmin.email,
        phone: newAdmin.phone,
        address: newAdmin.address,
        registrationDate: newAdmin.registrationDate,
        isApproved: newAdmin.isApproved
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json(formatErrorResponse('Server error', 500));
  }
};

// Login admin
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json(formatErrorResponse('All fields are required'));
    }

    // password is select:false on the schema.
    const admin = await Admin.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
    if (!admin) {
      return res.status(401).json(formatErrorResponse('Invalid credentials', 401));
    }

    // Verify the password BEFORE reporting approval state. Checking isApproved
    // first let anyone probe which email addresses have pending admin accounts.
    const isMatch = await comparePassword(password, admin.password);
    if (!isMatch) {
      return res.status(401).json(formatErrorResponse('Invalid credentials', 401));
    }

    if (!admin.isApproved) {
      return res.status(403).json(formatErrorResponse('This administrator account is not active. Ask the Super Admin to restore access.', 403));
    }

    // Determine role based on isDefaultAdmin field
    const role = admin.isDefaultAdmin ? 'super_admin' : 'sub_admin';

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens(admin._id, role, admin.tokenVersion);
    admin.refreshTokenHash = hashRefreshToken(refreshToken);
    admin.lastLogin = new Date();
    admin.lastSeenAt = new Date();
    await admin.save();

    // Set refresh token cookie
    setCookies(res, refreshToken, { refreshPath: '/api/admin/auth', csrfPath: '/' });
    // Send response
    res.status(200).json(formatAuthResponse(admin, accessToken, role));
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json(formatErrorResponse('Server error', 500));
  }
};

// Refresh token
const refreshToken = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) {
      return res.status(401).json(formatErrorResponse('Refresh token required', 401));
    }

    const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
    const admin = await Admin.findById(decoded.id);

    if (!admin || admin.tokenVersion !== decoded.tokenVersion) {
      return res.status(401).json(formatErrorResponse('Invalid refresh token', 401));
    }
    if (!admin.refreshTokenHash || admin.refreshTokenHash !== hashRefreshToken(refreshToken)) {
      return res.status(401).json(formatErrorResponse('Refresh token revoked', 401));
    }

    // Determine role based on isDefaultAdmin field
    const role = admin.isDefaultAdmin ? 'super_admin' : 'sub_admin';

    const tokens = generateTokens(admin._id, role, admin.tokenVersion);
    admin.refreshTokenHash = hashRefreshToken(tokens.refreshToken);
    await admin.save();
    setCookies(res, tokens.refreshToken, { refreshPath: '/api/admin/auth', csrfPath: '/' });

    res.json({
      success: true,
      accessToken: tokens.accessToken
    });
  } catch (error) {
    console.error('Refresh token error:', error);
    res.status(401).json(formatErrorResponse('Invalid refresh token', 401));
  }
};

// Logout
const logout = async (req, res) => {
  try {
    if (req.admin?._id) {
      await Admin.findByIdAndUpdate(req.admin._id, {
        $set: { refreshTokenHash: null },
        $inc: { tokenVersion: 1 },
      });
    }
    clearAuthCookies(res, { refreshPath: '/api/admin/auth', csrfPath: '/' });
    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json(formatErrorResponse('Server error', 500));
  }
};

// Check authentication
const checkAuth = async (req, res) => {
  try {
    // For admin routes, user info is in req.admin
    const id = req.admin?.id || req.user?.id;
    
    if (!id) {
      return res.status(401).json({ message: 'User not authenticated' });
    }
    
    // Check if it's an admin route
    if (req.admin) {
      const admin = await Admin.findById(id).select('-password');
      if (!admin) {
        return res.status(404).json({ message: 'Admin not found' });
      }
      res.status(200).json({
        success: true,
        message: 'Authenticated',
        user: publicAdminIdentity(admin)
      });
    } else {
      // It's a user route
      const user = await User.findById(id).select('-password');
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      res.status(200).json({ 
        success: true,
        message: 'Authenticated', 
        user 
      });
    }
  } catch (error) {
    console.error('Auth check error:', error.message);
    res.status(500).json({ message: 'Server error', error: publicError(error) });
  }
};

// NOTE: a second, weaker user-login handler (`loginUser`) used to live here.
// It issued tokens without a tokenVersion claim and stored the access token
// in a cookie, bypassing the UserSession checks the real user-login flow in
// controllers/userAuthController.js performs. It was never routed; removed so
// it cannot be wired up by accident.

// Forgot password
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json(formatErrorResponse('Please provide an email'));
    }

    const admin = await Admin.findOne({ email: String(email).toLowerCase().trim() });

    // Uniform response: a 404 here confirmed which addresses are admin accounts.
    if (admin) {
      const resetToken = generateResetToken();
      // Stored hashed, so a leaked database dump cannot be used to reset an
      // admin password directly.
      admin.resetPasswordToken = hashResetToken(resetToken);
      admin.resetPasswordExpires = Date.now() + 3600000; // 1 hour
      await admin.save();

      // A mail failure must not change the reply: a 500 for admin addresses and
      // a 200 for everything else would reveal which emails are admins.
      try {
        await sendResetEmail(admin.email, resetToken, 'admin', { name: admin.name });
      } catch (mailError) {
        console.error('Admin reset email not sent:', mailError.message);
      }
    }

    res.status(200).json({
      success: true,
      message: 'If that address belongs to an administrator account, a password reset email has been sent.'
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json(formatErrorResponse('Server error', 500));
  }
};

// Verify reset token
const verifyResetToken = async (req, res) => {
  try {
    const { token } = req.params;

    const admin = await Admin.findOne({
      resetPasswordToken: hashResetToken(token),
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!admin) {
      return res.status(400).json({ message: 'Invalid or expired reset token' });
    }

    res.json({ message: 'Valid reset token' });
  } catch (error) {
    console.error('Verify reset token error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Reset password
const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password) {
      return res.status(400).json(formatErrorResponse('Please provide a new password'));
    }
    if (String(password).length < 8) {
      return res.status(400).json(formatErrorResponse('Password must be at least 8 characters long'));
    }

    const admin = await Admin.findOne({
      resetPasswordToken: hashResetToken(token),
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!admin) {
      return res.status(400).json(formatErrorResponse('Invalid or expired reset token'));
    }

    admin.password = await hashPassword(password);
    admin.resetPasswordToken = undefined;
    admin.resetPasswordExpires = undefined;
    admin.tokenVersion = (admin.tokenVersion || 0) + 1;
    admin.refreshTokenHash = null;
    await admin.save();

    // Security notice; never blocks or fails the reset.
    sendPasswordChangedEmail(admin.email, { name: admin.name, audience: 'admin' }).catch(() => {});

    res.status(200).json({
      success: true,
      message: 'Password has been reset'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json(formatErrorResponse('Server error', 500));
  }
};

// Google OAuth
const googleAuth = (req, res) => {
  // Placeholder for Google OAuth
  res.status(501).json({ message: 'Google OAuth not implemented yet' });
};

const googleCallback = (req, res) => {
  // Placeholder for Google OAuth callback
  res.status(501).json({ message: 'Google OAuth callback not implemented yet' });
};

// GitHub OAuth
const githubAuth = (req, res) => {
  // Placeholder for GitHub OAuth
  res.status(501).json({ message: 'GitHub OAuth not implemented yet' });
};

const githubCallback = (req, res) => {
  // Placeholder for GitHub OAuth callback
  res.status(501).json({ message: 'GitHub OAuth callback not implemented yet' });
};

module.exports = {
  register,
  login,
  refreshToken,
  logout,
  checkAuth,
  forgotPassword,
  verifyResetToken,
  resetPassword,
  googleAuth,
  googleCallback,
  githubAuth,
  githubCallback
};