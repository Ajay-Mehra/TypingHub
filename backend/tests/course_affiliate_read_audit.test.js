require('./testConfigPlaceholders');
const strict = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const config = require('../config');
const auth = require('../middleware/authMiddleware');

async function runAffiliateReadAuditTests(check) {
  const originalFind = Admin.findById, originalUpdate = Admin.updateOne;
  let writes = 0;
  let doc = { _id: '507f1f77bcf86cd799439011', role: 'super_admin', isApproved: true,
    tokenVersion: 2, lastSeenAt: new Date(0) };
  Admin.findById = async () => doc;
  Admin.updateOne = () => { writes++; return Promise.resolve({}); };
  const token = (extra = {}) => jwt.sign({ id: '507f1f77bcf86cd799439011', role: 'super_admin', tokenVersion: 2, ...extra }, config.ACCESS_TOKEN_SECRET);
  const invoke = async (value, middleware = auth.verifySuperAdminReadOnly) => {
    let status = 200, accepted = false;
    const req = { header: () => value ? `Bearer ${value}` : undefined };
    const res = { status(code) { status = code; return this; }, json() { return this; } };
    await middleware(req, res, () => { accepted = true; });
    return { status, accepted };
  };
  try {
    strict.deepEqual(await invoke(token()), { status: 200, accepted: true });
    check(writes === 0, 'Audit authentication does not touch old admin presence');
    strict.equal((await invoke('')).status, 401);
    strict.equal((await invoke(token({ role: 'user' }))).status, 403);
    strict.equal((await invoke(token({ tokenVersion: 1 }))).status, 401);
    doc.isApproved = false;
    strict.equal((await invoke(token())).status, 403);
    doc.isApproved = true; doc.role = 'sub_admin';
    strict.equal((await invoke(token())).status, 403);
    doc = null;
    strict.equal((await invoke(token())).status, 401);
    check(writes === 0, 'Audit denied requests preserve presence and require live approval, role and token version');
    doc = { _id: '507f1f77bcf86cd799439011', role: 'super_admin', isApproved: true, tokenVersion: 2, lastSeenAt: new Date(0) };
    strict.equal((await invoke(token(), auth.verifyAdmin)).accepted, true);
    check(writes === 1, 'Operational authentication retains its presence update');
  } finally { Admin.findById = originalFind; Admin.updateOne = originalUpdate; }
}
module.exports = { runAffiliateReadAuditTests };
if (require.main === module) runAffiliateReadAuditTests((ok, message) => { strict(ok, message); console.log('PASS', message); })
  .catch(error => { console.error(error); process.exitCode = 1; });
