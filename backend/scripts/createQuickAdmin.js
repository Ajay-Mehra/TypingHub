const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');
const config = require('../config');

const createQuickAdmin = async () => {
  try {
    // useNewUrlParser / useUnifiedTopology were removed in the Mongoose 8
    // driver and are no longer meaningful options.
    await mongoose.connect(config.DB_URL);
    console.log('Connected to MongoDB');

    if (!config.DEFAULT_ADMIN_PASSWORD || config.DEFAULT_ADMIN_PASSWORD.length < 12) {
      throw new Error('DEFAULT_ADMIN_PASSWORD must be set to at least 12 characters before seeding an admin.');
    }

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ email: config.DEFAULT_ADMIN_EMAIL });
    
    if (existingAdmin) {
      console.log('Admin already exists:', existingAdmin.email);
      // Approve the existing admin
      existingAdmin.isApproved = true;
      existingAdmin.isDefaultAdmin = true;
      existingAdmin.role = 'super_admin';
      await existingAdmin.save();
      console.log('Admin approved and set as super_admin successfully!');
    } else {
      // Create new admin. Cost 12 to match utils/authUtils.hashPassword.
      const hashedPassword = await bcrypt.hash(config.DEFAULT_ADMIN_PASSWORD, 12);
      
      const newAdmin = new Admin({
        name: 'Super Admin',
        email: config.DEFAULT_ADMIN_EMAIL,
        phone: '1234567890',
        address: 'Admin Address',
        aadharNumber: '123456789012',
        aadharImage: 'default-aadhar.jpg',
        password: hashedPassword,
        isApproved: true,
        isDefaultAdmin: true,
        role: 'super_admin',
        registrationDate: new Date()
      });

      await newAdmin.save();
      console.log('Admin created successfully!');
      console.log(`Email: ${config.DEFAULT_ADMIN_EMAIL}`);
      // Password intentionally not logged — use DEFAULT_ADMIN_PASSWORD from .env
    }

    await mongoose.connection.close();
  } catch (error) {
    console.error('Error:', error.message);
    await mongoose.connection.close().catch(() => {});
    // Exit non-zero so a failed seed does not look like a success in CI/deploy.
    process.exitCode = 1;
  }
};

createQuickAdmin(); 