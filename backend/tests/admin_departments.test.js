const {
  DEPARTMENTS,
  ASSIGNABLE_DEPARTMENTS,
  hasDepartmentAccess,
  isSuperAdminDoc,
  isAdminOnline,
  publicAdminIdentity
} = require('../constants/adminDepartments');

function runAdminDepartmentTests(assert) {
  console.log('\n\x1b[33m%s\x1b[0m', '--- Admin Department Access Unit Tests ---');

  const superAdmin = { isDefaultAdmin: true, role: 'super_admin', departments: [] };
  assert(
    isSuperAdminDoc(superAdmin) === true,
    'Default admin is treated as Super Admin'
  );
  assert(
    hasDepartmentAccess(superAdmin, [DEPARTMENTS.COURSES_COUPONS]) === true,
    'Super Admin can access every department'
  );

  const passageOp = {
    isDefaultAdmin: false,
    role: 'sub_admin',
    departments: [DEPARTMENTS.PASSAGE_MANAGEMENT]
  };
  assert(
    hasDepartmentAccess(passageOp, [DEPARTMENTS.PASSAGE_MANAGEMENT]) === true,
    'Passage operator can access Passage Management'
  );
  assert(
    hasDepartmentAccess(passageOp, [DEPARTMENTS.COURSES_COUPONS]) === false,
    'Passage operator cannot access Courses & Coupons'
  );
  assert(
    hasDepartmentAccess(passageOp, [DEPARTMENTS.ADMIN_CONTROL]) === false,
    'Passage operator cannot access Admin & Security'
  );

  const unassigned = { isDefaultAdmin: false, role: 'sub_admin', departments: [] };
  assert(
    hasDepartmentAccess(unassigned, [DEPARTMENTS.PASSAGE_MANAGEMENT]) === false,
    'Operator with no assigned department cannot open any department'
  );

  assert(
    ASSIGNABLE_DEPARTMENTS.includes(DEPARTMENTS.ADMIN_CONTROL) === false,
    'Admin & Security is not an assignable operator department'
  );

  const identity = publicAdminIdentity({
    _id: 'abc',
    name: 'Ops',
    email: 'ops@example.com',
    isApproved: true,
    isDefaultAdmin: false,
    role: 'sub_admin',
    departments: [DEPARTMENTS.ADS_NEWS],
    refreshTokenHash: 'secret'
  });
  assert(identity.role === 'sub_admin', 'Public identity keeps sub_admin role');
  assert(identity.departments[0] === DEPARTMENTS.ADS_NEWS, 'Public identity includes assigned department');
  assert(identity.refreshTokenHash === undefined, 'Session hash is not copied onto the public identity');

  const online = isAdminOnline({
    isApproved: true,
    refreshTokenHash: 'hash',
    lastSeenAt: new Date()
  });
  const stale = isAdminOnline({
    isApproved: true,
    refreshTokenHash: 'hash',
    lastSeenAt: new Date(Date.now() - 20 * 60 * 1000)
  });
  const signedOut = isAdminOnline({
    isApproved: true,
    refreshTokenHash: null,
    lastSeenAt: new Date()
  });
  assert(online === true, 'Recent lastSeen plus a refresh session counts as online');
  assert(stale === false, 'Last seen older than 10 minutes is offline');
  assert(signedOut === false, 'Logged-out operator is not shown as online');
}

module.exports = { runAdminDepartmentTests };
