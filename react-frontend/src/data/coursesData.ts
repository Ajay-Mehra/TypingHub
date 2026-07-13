/**
 * coursesData.ts — Single source of truth for all courses.
 *
 * featured: true  → shown on the public Landing page (TypingCourseLanding)
 * featured: false → shown only inside the user Dashboard
 *
 * To promote/demote a course just flip its `featured` flag here.
 * Both the Landing page and Dashboard will update automatically.
 */

import {
  faKeyboard,
  faFileAlt,
  faTrain,
  faGavel,
  faUniversity,
  faUserTie,
  faBriefcase,
  faBalanceScale,
  faShieldAlt,
  faHospital,
} from '@fortawesome/free-solid-svg-icons';
import { IconDefinition } from '@fortawesome/fontawesome-svg-core';

export interface Course {
  id: string;
  icon: IconDefinition;
  title: string;
  description: string;
  price: string;
  priceNumeric: number;
  validityMonths: number;
  category: string;
  color: string;
  /** true  → visible on public Landing page AND Dashboard
   *  false → visible only inside the Dashboard */
  featured: boolean;
}

export const coursesData: Course[] = [
  {
    id: 'complete-typing-course',
    icon: faKeyboard,
    title: 'Complete Typing Course',
    description: 'Master typing from basics to advanced. Lifetime access with certificate.',
    price: '₹199',
    priceNumeric: 199,
    validityMonths: 12,
    category: 'Complete',
    color: '#1976d2',
    featured: true,
  },
  {
    id: 'ssc-cgl',
    icon: faFileAlt,
    title: 'SSC-CGL Mocks',
    description: 'Real exam interface with 2000 key depressions in 15 minutes practice.',
    price: '₹79',
    priceNumeric: 79,
    validityMonths: 6,
    category: 'SSC',
    color: '#2e7d32',
    featured: true,
  },
  {
    id: 'ssc-chsl',
    icon: faFileAlt,
    title: 'SSC-CHSL Mocks',
    description: 'LDC/DEO posts — 1750 key depressions in 10 minutes practice.',
    price: '₹79',
    priceNumeric: 79,
    validityMonths: 6,
    category: 'SSC',
    color: '#2e7d32',
    featured: false,
  },
  {
    id: 'rrb-ntpc',
    icon: faTrain,
    title: 'RRB-NTPC Mocks',
    description: 'Hindi & English focus with 1500 key depressions in 10 minutes.',
    price: '₹79',
    priceNumeric: 79,
    validityMonths: 6,
    category: 'Railway',
    color: '#e65100',
    featured: true,
  },
  {
    id: 'supreme-court',
    icon: faGavel,
    title: 'Supreme Court Mocks',
    description: 'High accuracy focused tests for judicial exam preparation.',
    price: '₹79',
    priceNumeric: 79,
    validityMonths: 6,
    category: 'Court',
    color: '#8e24aa',
    featured: true,
  },
  {
    id: 'banking-exam',
    icon: faUniversity,
    title: 'Banking Exam Mocks',
    description: 'IBPS, SBI, RBI typing tests with real exam patterns.',
    price: '₹79',
    priceNumeric: 79,
    validityMonths: 6,
    category: 'Banking',
    color: '#1565c0',
    featured: false,
  },
  {
    id: 'junior-assistant',
    icon: faUserTie,
    title: 'Junior Assistant Mocks',
    description: 'Practice for Junior Assistant typing with accurate exam conditions.',
    price: '₹79',
    priceNumeric: 79,
    validityMonths: 6,
    category: 'Govt',
    color: '#2e7d32',
    featured: false,
  },
  {
    id: 'superintendent',
    icon: faBriefcase,
    title: 'Superintendent Mocks',
    description: 'Excel in Superintendent typing with exam-like practice sessions.',
    price: '₹79',
    priceNumeric: 79,
    validityMonths: 6,
    category: 'Govt',
    color: '#e65100',
    featured: false,
  },
  {
    id: 'allahabad-high-court',
    icon: faGavel,
    title: 'Allahabad High Court Mocks',
    description: 'Prepare with legal passages for High Court typing examinations.',
    price: '₹79',
    priceNumeric: 79,
    validityMonths: 6,
    category: 'Court',
    color: '#8e24aa',
    featured: false,
  },
  {
    id: 'up-police',
    icon: faShieldAlt,
    title: 'UP Police Mocks',
    description: 'Practice for UP Police typing test with real exam patterns.',
    price: '₹79',
    priceNumeric: 79,
    validityMonths: 6,
    category: 'Police',
    color: '#c62828',
    featured: true,
  },
  {
    id: 'bihar-police',
    icon: faShieldAlt,
    title: 'Bihar Police Mocks',
    description: 'Bihar Police typing test preparation with exam-like passages.',
    price: '₹79',
    priceNumeric: 79,
    validityMonths: 6,
    category: 'Police',
    color: '#ad1457',
    featured: false,
  },
  {
    id: 'aiims-crc',
    icon: faHospital,
    title: 'AIIMS CRC Mocks',
    description: 'Practice with medical terminology for AIIMS CRC typing test.',
    price: '₹79',
    priceNumeric: 79,
    validityMonths: 6,
    category: 'Medical',
    color: '#1565c0',
    featured: false,
  },
];

/** All courses — used in Dashboard */
export const allCourses = coursesData;

/** Only featured courses — used on Landing page */
export const featuredCourses = coursesData.filter(c => c.featured);
