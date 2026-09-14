const DEPARTMENTS = {
  PASSAGE_MANAGEMENT: 'passage-management',
  EXAM_COMPETITION: 'exam-competition',
  CONTENT_PRODUCTS: 'content-products',
  COURSES_COUPONS: 'courses-coupons',
  ADS_NEWS: 'ads-news',
  ADMIN_CONTROL: 'admin-control'
};

const ASSIGNABLE_DEPARTMENTS = [
  DEPARTMENTS.PASSAGE_MANAGEMENT,
  DEPARTMENTS.EXAM_COMPETITION,
  DEPARTMENTS.CONTENT_PRODUCTS,
  DEPARTMENTS.COURSES_COUPONS,
  DEPARTMENTS.ADS_NEWS
];

const DEPARTMENT_LABELS = {
  [DEPARTMENTS.PASSAGE_MANAGEMENT]: 'Passage Management',
  [DEPARTMENTS.EXAM_COMPETITION]: 'Exam & Competition',
  [DEPARTMENTS.CONTENT_PRODUCTS]: 'Content & Products',
  [DEPARTMENTS.COURSES_COUPONS]: 'Courses & Coupons',
  [DEPARTMENTS.ADS_NEWS]: 'News & Announcements',
  [DEPARTMENTS.ADMIN_CONTROL]: 'Admin & Security'
};

const DELETE_TYPE_DEPARTMENT = {
  passage: DEPARTMENTS.PASSAGE_MANAGEMENT,
  test: DEPARTMENTS.PASSAGE_MANAGEMENT,
  question: DEPARTMENTS.PASSAGE_MANAGEMENT,
  live_exam: DEPARTMENTS.EXAM_COMPETITION,
  blog: DEPARTMENTS.CONTENT_PRODUCTS,
  product: DEPARTMENTS.CONTENT_PRODUCTS,
  order: DEPARTMENTS.CONTENT_PRODUCTS,
  course: DEPARTMENTS.COURSES_COUPONS,
  coupon: DEPARTMENTS.COURSES_COUPONS,
  hero_slide: DEPARTMENTS.ADS_NEWS,
  notice: DEPARTMENTS.ADS_NEWS
};

const DELETE_REQUEST_TYPES = Object.keys(DELETE_TYPE_DEPARTMENT);

const ONLINE_WINDOW_MS = 10 * 60 * 1000;
const LAST_SEEN_TOUCH_MS = 60 * 1000;

function isSuperAdminDoc(admin) {
  return Boolean(admin && (admin.isDefaultAdmin || admin.role === 'super_admin'));
}

function hasDepartmentAccess(admin, departmentIds) {
  if (isSuperAdminDoc(admin)) return true;
  const assigned = Array.isArray(admin?.departments) ? admin.departments : [];
  const needed = Array.isArray(departmentIds) ? departmentIds : [departmentIds];
  return needed.some((id) => assigned.includes(id));
}

function isAdminOnline(admin) {
  if (!admin?.isApproved || !admin.refreshTokenHash || !admin.lastSeenAt) return false;
  return Date.now() - new Date(admin.lastSeenAt).getTime() < ONLINE_WINDOW_MS;
}

function publicAdminIdentity(admin) {
  const role = isSuperAdminDoc(admin) ? 'super_admin' : 'sub_admin';
  return {
    id: admin._id,
    _id: admin._id,
    name: admin.name,
    email: admin.email,
    role,
    departments: role === 'super_admin' ? [] : (admin.departments || []),
    isApproved: Boolean(admin.isApproved),
    isDefaultAdmin: Boolean(admin.isDefaultAdmin)
  };
}

function serializeOperator(admin) {
  const departments = Array.isArray(admin.departments) ? admin.departments : [];
  return {
    _id: admin._id,
    name: admin.name,
    email: admin.email,
    phone: admin.phone || '',
    role: isSuperAdminDoc(admin) ? 'super_admin' : 'sub_admin',
    departments,
    department: departments[0] || null,
    isApproved: Boolean(admin.isApproved),
    isDefaultAdmin: Boolean(admin.isDefaultAdmin),
    isOnline: isAdminOnline(admin),
    lastLogin: admin.lastLogin || null,
    lastSeenAt: admin.lastSeenAt || null,
    registrationDate: admin.registrationDate || null,
    aadharImage: admin.aadharImage || ''
  };
}

module.exports = {
  DEPARTMENTS,
  ASSIGNABLE_DEPARTMENTS,
  DEPARTMENT_LABELS,
  DELETE_TYPE_DEPARTMENT,
  DELETE_REQUEST_TYPES,
  ONLINE_WINDOW_MS,
  LAST_SEEN_TOUCH_MS,
  isSuperAdminDoc,
  hasDepartmentAccess,
  isAdminOnline,
  publicAdminIdentity,
  serializeOperator
};
