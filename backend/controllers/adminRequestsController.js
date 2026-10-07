const Admin = require('../models/Admin');
const { removeAadharFileIfExists } = require('../utils/aadharSecurity');
const { publicError } = require('../utils/safeError');
const { hashPassword, sendPasswordChangedEmail } = require('../utils/authUtils');
const {
  ASSIGNABLE_DEPARTMENTS,
  serializeOperator
} = require('../constants/adminDepartments');

const OPERATOR_SELECT = 'name email phone address isApproved role isDefaultAdmin registrationDate aadharImage lastLogin lastSeenAt departments refreshTokenHash';

const findOperators = () => Admin.find({ isDefaultAdmin: { $ne: true } })
  .select(OPERATOR_SELECT)
  .sort({ registrationDate: -1 });

const getAdminRequests = async (req, res) => {
  try {
    const operators = await findOperators();
    const serialized = operators.map(serializeOperator);
    const pendingAdmins = serialized.filter((admin) => !admin.isApproved);
    const approvedAdmins = serialized.filter((admin) => admin.isApproved);

    res.status(200).json({
      pendingAdmins,
      approvedAdmins,
      operators: serialized,
      onlineOperators: serialized.filter((admin) => admin.isOnline)
    });
  } catch (error) {
    console.error('Error in getAdminRequests:', error);
    res.status(500).json({
      message: 'Error fetching admin requests',
      error: publicError(error)
    });
  }
};

const normalizeDepartment = (department) => {
  const value = Array.isArray(department) ? department[0] : department;
  return ASSIGNABLE_DEPARTMENTS.includes(value) ? value : null;
};

const createOperator = async (req, res) => {
  try {
    const { name, email, password, phone, department } = req.body;
    const assigned = normalizeDepartment(department);

    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: 'Name is required' });
    }
    if (!email || !String(email).trim()) {
      return res.status(400).json({ message: 'Email is required' });
    }
    if (!assigned) {
      return res.status(400).json({ message: 'A valid department is required' });
    }
    if (!password || String(password).length < 10) {
      return res.status(400).json({ message: 'Password must be at least 10 characters long' });
    }

    const normalisedEmail = String(email).toLowerCase().trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalisedEmail)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    const existing = await Admin.findOne({ email: normalisedEmail });
    if (existing) {
      return res.status(400).json({ message: 'An administrator with this email already exists' });
    }

    const admin = new Admin({
      name: String(name).trim(),
      email: normalisedEmail,
      phone: phone ? String(phone).trim() : '',
      address: '',
      password: await hashPassword(password),
      isApproved: true,
      isDefaultAdmin: false,
      role: 'sub_admin',
      departments: [assigned],
      registrationDate: new Date()
    });
    await admin.save();

    res.status(201).json({
      message: 'Operator created. Share the email and password with them.',
      operator: serializeOperator(admin)
    });
  } catch (error) {
    console.error('Error in createOperator:', error);
    res.status(500).json({
      message: 'Error creating operator',
      error: publicError(error)
    });
  }
};

const updateOperator = async (req, res) => {
  try {
    const admin = await Admin.findById(req.params.id);
    if (!admin || admin.isDefaultAdmin) {
      return res.status(404).json({ message: 'Operator not found' });
    }

    if (req.body.name && String(req.body.name).trim()) {
      admin.name = String(req.body.name).trim();
    }
    if (req.body.phone !== undefined) {
      admin.phone = String(req.body.phone || '').trim();
    }
    const assigned = normalizeDepartment(req.body.department);
    if (assigned) {
      admin.departments = [assigned];
    }

    await admin.save();
    res.status(200).json({
      message: 'Operator updated',
      operator: serializeOperator(admin)
    });
  } catch (error) {
    console.error('Error in updateOperator:', error);
    res.status(500).json({
      message: 'Error updating operator',
      error: publicError(error)
    });
  }
};

const revokeOperatorSession = async (admin) => {
  admin.isApproved = false;
  admin.refreshTokenHash = null;
  admin.tokenVersion = (admin.tokenVersion || 0) + 1;
  await admin.save();
};

const disableOperator = async (req, res) => {
  try {
    const admin = await Admin.findById(req.params.id);
    if (!admin) {
      return res.status(404).json({ message: 'Operator not found' });
    }
    if (admin.isDefaultAdmin) {
      return res.status(403).json({ message: 'Cannot disable the Super Admin account' });
    }
    if (String(req.admin._id) === String(admin._id)) {
      return res.status(400).json({ message: 'You cannot disable your own account' });
    }

    await revokeOperatorSession(admin);
    res.status(200).json({
      message: 'Operator removed from post. They cannot log in until you restore access.',
      operator: serializeOperator(admin)
    });
  } catch (error) {
    console.error('Error in disableOperator:', error);
    res.status(500).json({
      message: 'Error disabling operator',
      error: publicError(error)
    });
  }
};

const enableOperator = async (req, res) => {
  try {
    const admin = await Admin.findById(req.params.id);
    if (!admin || admin.isDefaultAdmin) {
      return res.status(404).json({ message: 'Operator not found' });
    }

    const assigned = normalizeDepartment(req.body.department) || (admin.departments && admin.departments[0]);
    if (!assigned) {
      return res.status(400).json({ message: 'Assign a department before restoring access' });
    }

    admin.departments = [assigned];
    admin.isApproved = true;
    admin.role = 'sub_admin';
    await admin.save();

    res.status(200).json({
      message: 'Operator access restored. They can log in with their existing password.',
      operator: serializeOperator(admin)
    });
  } catch (error) {
    console.error('Error in enableOperator:', error);
    res.status(500).json({
      message: 'Error restoring operator',
      error: publicError(error)
    });
  }
};

const resetOperatorPassword = async (req, res) => {
  try {
    const { password } = req.body;
    if (!password || String(password).length < 10) {
      return res.status(400).json({ message: 'Password must be at least 10 characters long' });
    }

    const admin = await Admin.findById(req.params.id);
    if (!admin || admin.isDefaultAdmin) {
      return res.status(404).json({ message: 'Operator not found' });
    }

    admin.password = await hashPassword(password);
    admin.refreshTokenHash = null;
    admin.tokenVersion = (admin.tokenVersion || 0) + 1;
    await admin.save();
    // Tell the operator their password changed (the password itself is never emailed).
    sendPasswordChangedEmail(admin.email, { name: admin.name, audience: 'admin', by: 'super_admin' }).catch(() => {});

    res.status(200).json({
      message: 'Password updated. Share the new password with the operator; their current session was signed out.'
    });
  } catch (error) {
    console.error('Error in resetOperatorPassword:', error);
    res.status(500).json({
      message: 'Error resetting password',
      error: publicError(error)
    });
  }
};

const approveAdmin = async (req, res) => {
  try {
    const admin = await Admin.findById(req.params.id);
    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }
    if (admin.isDefaultAdmin) {
      return res.status(403).json({ message: 'Cannot modify the Super Admin account' });
    }

    const assigned = normalizeDepartment(req.body.department) || (admin.departments && admin.departments[0]);
    if (!assigned) {
      return res.status(400).json({ message: 'Assign a department before approving access' });
    }

    admin.departments = [assigned];
    admin.isApproved = true;
    admin.role = 'sub_admin';
    await admin.save();

    res.status(200).json({ message: 'Admin approved successfully', operator: serializeOperator(admin) });
  } catch (error) {
    console.error('Error in approveAdmin:', error);
    res.status(500).json({
      message: 'Error approving admin',
      error: publicError(error)
    });
  }
};

const rejectAdmin = async (req, res) => {
  try {
    const admin = await Admin.findById(req.params.id);
    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }
    if (admin.isDefaultAdmin) {
      return res.status(403).json({ message: 'Cannot remove the Super Admin account' });
    }
    if (admin.isApproved) {
      return res.status(400).json({
        message: 'Disable an active operator instead of deleting them. Restore access later if needed.'
      });
    }

    removeAadharFileIfExists(admin.aadharImage);
    await Admin.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Pending application deleted' });
  } catch (error) {
    console.error('Error in rejectAdmin:', error);
    res.status(500).json({
      message: 'Error rejecting admin',
      error: publicError(error)
    });
  }
};

const removeAdmin = async (req, res) => {
  return disableOperator(req, res);
};

module.exports = {
  getAdminRequests,
  approveAdmin,
  rejectAdmin,
  removeAdmin,
  createOperator,
  updateOperator,
  disableOperator,
  enableOperator,
  resetOperatorPassword
};
