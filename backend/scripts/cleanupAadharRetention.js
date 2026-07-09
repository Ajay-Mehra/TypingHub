/* eslint-disable no-console */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Admin = require('../models/Admin');
const { SECURE_AADHAR_DIR, removeAadharFileIfExists } = require('../utils/aadharSecurity');

const RETENTION_DAYS = Number(process.env.AADHAR_RETENTION_DAYS || 30);

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const now = Date.now();
    const cutoff = now - RETENTION_DAYS * 24 * 60 * 60 * 1000;
    const admins = await Admin.find({}, 'aadharImage isApproved registrationDate').lean();
    const keepSet = new Set();

    for (const admin of admins) {
      if (!admin.aadharImage) continue;
      const registrationTime = new Date(admin.registrationDate || 0).getTime();
      const isFreshUnapproved = admin.isApproved === false && registrationTime >= cutoff;
      if (admin.isApproved === true || isFreshUnapproved) {
        keepSet.add(path.basename(admin.aadharImage));
      } else {
        removeAadharFileIfExists(admin.aadharImage);
      }
    }

    if (!fs.existsSync(SECURE_AADHAR_DIR)) {
      console.log('No secure Aadhar directory found, nothing to clean.');
      return;
    }

    const files = fs.readdirSync(SECURE_AADHAR_DIR);
    let removedOrphans = 0;
    for (const file of files) {
      if (!keepSet.has(file)) {
        removeAadharFileIfExists(file);
        removedOrphans += 1;
      }
    }

    console.log(`Aadhar retention cleanup complete. Removed orphan files: ${removedOrphans}. Retention days: ${RETENTION_DAYS}`);
  } catch (error) {
    console.error('Aadhar retention cleanup failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
};

run();
