export const ADMIN_DEPARTMENTS = {
  PASSAGE_MANAGEMENT: 'passage-management',
  EXAM_COMPETITION: 'exam-competition',
  CONTENT_PRODUCTS: 'content-products',
  COURSES_COUPONS: 'courses-coupons',
  ADS_NEWS: 'ads-news',
  ADMIN_CONTROL: 'admin-control'
} as const;

export type AdminDepartmentId = typeof ADMIN_DEPARTMENTS[keyof typeof ADMIN_DEPARTMENTS];

export const ASSIGNABLE_DEPARTMENTS: { id: Exclude<AdminDepartmentId, 'admin-control'>; label: string }[] = [
  { id: ADMIN_DEPARTMENTS.PASSAGE_MANAGEMENT, label: 'Passage Management' },
  { id: ADMIN_DEPARTMENTS.EXAM_COMPETITION, label: 'Exam & Competition' },
  { id: ADMIN_DEPARTMENTS.CONTENT_PRODUCTS, label: 'Content & Products' },
  { id: ADMIN_DEPARTMENTS.COURSES_COUPONS, label: 'Courses & Coupons' },
  { id: ADMIN_DEPARTMENTS.ADS_NEWS, label: 'News & Announcements' }
];

export const DEPARTMENT_LABELS: Record<string, string> = {
  [ADMIN_DEPARTMENTS.PASSAGE_MANAGEMENT]: 'Passage Management',
  [ADMIN_DEPARTMENTS.EXAM_COMPETITION]: 'Exam & Competition',
  [ADMIN_DEPARTMENTS.CONTENT_PRODUCTS]: 'Content & Products',
  [ADMIN_DEPARTMENTS.COURSES_COUPONS]: 'Courses & Coupons',
  [ADMIN_DEPARTMENTS.ADS_NEWS]: 'News & Announcements',
  [ADMIN_DEPARTMENTS.ADMIN_CONTROL]: 'Admin & Security'
};

export interface DepartmentUser {
  role?: string;
  isDefaultAdmin?: boolean;
  departments?: string[];
}

export const isSuperAdminUser = (user?: DepartmentUser | null): boolean => {
  return Boolean(user && (user.role === 'super_admin' || user.isDefaultAdmin));
};

export const canAccessDepartment = (user: DepartmentUser | null | undefined, departmentId: string): boolean => {
  if (!user) return false;
  if (isSuperAdminUser(user)) return true;
  const assigned = Array.isArray(user.departments) ? user.departments : [];
  return assigned.includes(departmentId);
};

export const generateOperatorPassword = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
  const bytes = new Uint8Array(14);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => chars[b % chars.length]).join('');
};
