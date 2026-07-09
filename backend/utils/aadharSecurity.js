const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const SECURE_AADHAR_DIR = path.join(__dirname, '..', 'secure-uploads', 'aadhar');
const AUDIT_LOG_DIR = path.join(__dirname, '..', 'logs');
const AUDIT_LOG_FILE = path.join(AUDIT_LOG_DIR, 'aadhar-access.log');
const ALGO = 'aes-256-gcm';
const IV_LENGTH = 12;
const TAG_LENGTH = 16;

const MIME_BY_EXT = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp'
};

const ensureDir = (dirPath) => {
  fs.mkdirSync(dirPath, { recursive: true });
};

const getKey = () => {
  const seed = process.env.AADHAR_FILE_KEY || process.env.JWT_SECRET || process.env.ACCESS_TOKEN_SECRET || 'typinghub-aadhar-fallback';
  return crypto.createHash('sha256').update(seed).digest();
};

const encryptBuffer = (buffer) => {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGO, getKey(), iv);
  const encrypted = Buffer.concat([cipher.update(buffer), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]);
};

const decryptBuffer = (buffer) => {
  if (!buffer || buffer.length <= IV_LENGTH + TAG_LENGTH) {
    throw new Error('Encrypted Aadhar file is invalid or corrupted');
  }
  const iv = buffer.subarray(0, IV_LENGTH);
  const tag = buffer.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH);
  const encrypted = buffer.subarray(IV_LENGTH + TAG_LENGTH);
  const decipher = crypto.createDecipheriv(ALGO, getKey(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]);
};

const encryptFileInPlace = (filePath) => {
  const plain = fs.readFileSync(filePath);
  const encrypted = encryptBuffer(plain);
  fs.writeFileSync(filePath, encrypted);
};

const decryptFileToBuffer = (filePath) => {
  const encrypted = fs.readFileSync(filePath);
  return decryptBuffer(encrypted);
};

const removeAadharFileIfExists = (filename) => {
  if (!filename) return false;
  const safe = path.basename(filename);
  const filePath = path.join(SECURE_AADHAR_DIR, safe);
  if (!fs.existsSync(filePath)) return false;
  fs.unlinkSync(filePath);
  return true;
};

const getMimeTypeForAadharFile = (filename) => {
  const ext = path.extname(filename || '').toLowerCase();
  return MIME_BY_EXT[ext] || 'application/octet-stream';
};

const appendAadharAuditLog = ({ adminId, adminEmail, action, filename, ip, userAgent, status }) => {
  try {
    ensureDir(AUDIT_LOG_DIR);
    const entry = {
      ts: new Date().toISOString(),
      adminId: adminId || null,
      adminEmail: adminEmail || null,
      action,
      filename: filename || null,
      ip: ip || null,
      userAgent: userAgent || null,
      status: status || 'unknown'
    };
    fs.appendFileSync(AUDIT_LOG_FILE, `${JSON.stringify(entry)}\n`);
  } catch (err) {
    console.error('Failed to write Aadhar audit log:', err.message);
  }
};

module.exports = {
  SECURE_AADHAR_DIR,
  ensureDir,
  encryptFileInPlace,
  decryptFileToBuffer,
  removeAadharFileIfExists,
  getMimeTypeForAadharFile,
  appendAadharAuditLog
};
