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
    price: '₹999',
    category: 'Complete',
    color: '#1976d2',
    featured: true,
  },
  {
    id: 'ssc-cgl',
    icon: faFileAlt,
    title: 'SSC-CGL Mocks',
    description: 'Real exam interface with 2000 key depressions in 15 minutes practice.',
    price: '₹499',
    category: 'SSC',
    color: '#2e7d32',
    featured: true,
  },
  {
    id: 'ssc-chsl',
    icon: faFileAlt,
    title: 'SSC-CHSL Mocks',
    description: 'LDC/DEO posts — 1750 key depressions in 10 minutes practice.',
    price: '₹499',
    category: 'SSC',
    color: '#2e7d32',
    featured: false,
  },
  {
    id: 'rrb-ntpc',
    icon: faTrain,
    title: 'RRB-NTPC Typing Test',
    description: 'Hindi & English focus with 1500 key depressions in 10 minutes.',
    price: '₹399',
    category: 'Railway',
    color: '#e65100',
    featured: true,
  },
  {
    id: 'supreme-court',
    icon: faGavel,
    title: 'Supreme Court Mocks',
    description: 'High accuracy focused tests for judicial exam preparation.',
    price: '₹449',
    category: 'Court',
    color: '#8e24aa',
    featured: true,
  },
  {
    id: 'banking-exam',
    icon: faUniversity,
    title: 'Banking Exam Tests',
    description: 'IBPS, SBI, RBI typing tests with real exam patterns.',
    price: '₹399',
    category: 'Banking',
    color: '#1565c0',
    featured: false,
  },
  {
    id: 'junior-assistant',
    icon: faUserTie,
    title: 'Junior Assistant',
    description: 'Practice for Junior Assistant typing with accurate exam conditions.',
    price: '₹349',
    category: 'Govt',
    color: '#2e7d32',
    featured: false,
  },
  {
    id: 'superintendent',
    icon: faBriefcase,
    title: 'Superintendent Test',
    description: 'Excel in Superintendent typing with exam-like practice sessions.',
    price: '₹349',
    category: 'Govt',
    color: '#e65100',
    featured: false,
  },
  {
    id: 'allahabad-high-court',
    icon: faGavel,
    title: 'Allahabad High Court',
    description: 'Prepare with legal passages for High Court typing examinations.',
    price: '₹429',
    category: 'Court',
    color: '#8e24aa',
    featured: false,
  },
  {
    id: 'up-police',
    icon: faShieldAlt,
    title: 'UP Police Typing',
    description: 'Practice for UP Police typing test with real exam patterns.',
    price: '₹329',
    category: 'Police',
    color: '#c62828',
    featured: true,
  },
  {
    id: 'bihar-police',
    icon: faShieldAlt,
    title: 'Bihar Police Typing',
    description: 'Bihar Police typing test preparation with exam-like passages.',
    price: '₹329',
    category: 'Police',
    color: '#ad1457',
    featured: false,
  },
  {
    id: 'aiims-crc',
    icon: faHospital,
    title: 'AIIMS CRC Typing',
    description: 'Practice with medical terminology for AIIMS CRC typing test.',
    price: '₹379',
    category: 'Medical',
    color: '#1565c0',
    featured: false,
  },
];

/** All courses — used in Dashboard */
export const allCourses = coursesData;

/** Only featured courses — used on Landing page */
export const featuredCourses = coursesData.filter(c => c.featured);
