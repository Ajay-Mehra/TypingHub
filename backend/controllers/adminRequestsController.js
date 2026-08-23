const Admin = require('../models/Admin');
const bcrypt = require('bcryptjs');
const { removeAadharFileIfExists } = require('../utils/aadharSecurity');
const { publicError } = require('../utils/safeError');

// Get all admin requests and approved admins
const getAdminRequests = async (req, res) => {
  try {
    // Fetch pending admins (excluding default/super admins)
    const pendingAdmins = await Admin.find({ 
        isApproved: false,
        isDefaultAdmin: { $ne: true } 
      })
      // Explicit allow-list. The old projection excluded '-refreshToken', a
      // field that does not exist on the Admin schema — the real field is
      // `refreshTokenHash`, so every admin's session credential was returned,
      // along with their 12-digit Aadhaar number.
      .select('name email phone address isApproved role isDefaultAdmin registrationDate aadharImage lastLogin')
      .sort({ registrationDate: -1 });

    // Fetch approved admins (excluding default/super admins)
    const approvedAdmins = await Admin.find({
        isApproved: true,
        isDefaultAdmin: { $ne: true } 
      })
      // Explicit allow-list. The old projection excluded '-refreshToken', a
      // field that does not exist on the Admin schema — the real field is
      // `refreshTokenHash`, so every admin's session credential was returned,
      // along with their 12-digit Aadhaar number.
      .select('name email phone address isApproved role isDefaultAdmin registrationDate aadharImage lastLogin')
      .sort({ registrationDate: -1 });

    // Format the dates and prepare the response
    const formatAdminData = (admin) => ({
      ...admin.toObject(),
      registrationDate: admin.registrationDate ? 
        new Date(admin.registrationDate).toLocaleString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        }) : 'N/A'
    });

    const formattedPendingAdmins = pendingAdmins.map(formatAdminData);
    const formattedApprovedAdmins = approvedAdmins.map(formatAdminData);

    res.status(200).json({
      pendingAdmins: formattedPendingAdmins,
      approvedAdmins: formattedApprovedAdmins
    });
  } catch (error) {
    console.error('Error in getAdminRequests:', error);
    res.status(500).json({ 
      message: 'Error fetching admin requests',
      error: publicError(error) 
    });
  }
};

// Approve admin request
const approveAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    const admin = await Admin.findById(id);
    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }

    admin.isApproved = true;
    await admin.save();

    res.status(200).json({ message: 'Admin approved successfully' });
  } catch (error) {
    console.error('Error in approveAdmin:', error);
    res.status(500).json({ 
      message: 'Error approving admin',
      error: publicError(error) 
    });
  }
};

// Reject admin request
const rejectAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    const admin = await Admin.findById(id);
    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }

    removeAadharFileIfExists(admin.aadharImage);
    await Admin.findByIdAndDelete(id);
    res.status(200).json({ message: 'Admin rejected successfully' });
  } catch (error) {
    console.error('Error in rejectAdmin:', error);
    res.status(500).json({ 
      message: 'Error rejecting admin',
      error: publicError(error) 
    });
  }
};

// Remove an approved admin (soft delete or set inactive)
const removeAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    const admin = await Admin.findById(id);

    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }

    // Prevent removing a default/super admin
    if (admin.isDefaultAdmin) {
      return res.status(403).json({ message: 'Cannot remove a default administrator' });
    }

    // For removal, we'll just delete the entry. Alternatively, you could set isApproved: false
    removeAadharFileIfExists(admin.aadharImage);
    await Admin.findByIdAndDelete(id);
    res.status(200).json({ message: 'Admin removed successfully' });
  } catch (error) {
    console.error('Error in removeAdmin:', error);
    res.status(500).json({ 
      message: 'Error removing admin',
      error: publicError(error) 
    });
  }
};

module.exports = {
  getAdminRequests,
  approveAdmin,
  rejectAdmin,
  removeAdmin
}; 