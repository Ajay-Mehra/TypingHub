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

/**
 * Derives the AES-256-GCM key for Aadhaar images at rest.
 *
 * Three problems with the previous version:
 *  - It read AADHAR_FILE_KEY, but .env.example documents AADHAAR_ENCRYPTION_KEY,
 *    so anyone following the template silently got a fallback key.
 *  - It fell back to the literal string 'typinghub-aadhar-fallback', i.e. a key
 *    that is public in the source tree — no protection at all.
 *  - Falling back to JWT_SECRET couples the encryption key to the token signing
 *    key, so rotating the JWT secret makes every stored Aadhaar image
 *    permanently undecryptable.
 *
 * Both env-var spellings are accepted for backwards compatibility, and in
 * production a dedicated key is mandatory.
 */
const getKey = () => {
  const dedicated = process.env.AADHAR_ENCRYPTION_KEY || process.env.AADHAR_FILE_KEY;

  if (dedicated) {
    if (String(dedicated).length < 32) {
      throw new Error('AADHAR_ENCRYPTION_KEY must be at least 32 characters');
    }
    return crypto.createHash('sha256').update(dedicated).digest();
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'AADHAR_ENCRYPTION_KEY is not configured. Refusing to handle Aadhaar documents ' +
      'with a derived or default key in production.'
    );
  }

  // Development only. Legacy files encrypted before a dedicated key existed
  // were keyed off JWT_SECRET, so keep that path for local decryption.
  const legacySeed = process.env.JWT_SECRET || process.env.ACCESS_TOKEN_SECRET;
  if (!legacySeed) {
    throw new Error('No Aadhaar encryption key available (set AADHAR_ENCRYPTION_KEY)');
  }
  console.warn(
    '[aadharSecurity] AADHAR_ENCRYPTION_KEY is not set; falling back to JWT_SECRET. ' +
    'This is permitted in development only.'
  );
  return crypto.createHash('sha256').update(legacySeed).digest();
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
