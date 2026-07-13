/**
 * Courses Data - Backend Reference
 * Mirror of frontend coursesData for server-side validation
 */

const coursesData = [
  {
    id: 'complete-typing-course',
    title: 'Complete Typing Course',
    description: 'Master typing from basics to advanced. Lifetime access with certificate.',
    price: '₹199',
    category: 'Complete',
    featured: true,
  },
  {
    id: 'ssc-cgl',
    title: 'SSC-CGL Mocks',
    description: 'Real exam interface with 2000 key depressions in 15 minutes practice.',
    price: '₹79',
    category: 'SSC',
    featured: true,
  },
  {
    id: 'ssc-chsl',
    title: 'SSC-CHSL Mocks',
    description: 'LDC/DEO posts — 1750 key depressions in 10 minutes practice.',
    price: '₹79',
    category: 'SSC',
    featured: false,
  },
  {
    id: 'rrb-ntpc',
    title: 'RRB-NTPC Mocks',
    description: 'Hindi & English focus with 1500 key depressions in 10 minutes.',
    price: '₹79',
    category: 'Railway',
    featured: true,
  },
  {
    id: 'supreme-court',
    title: 'Supreme Court Mocks',
    description: 'High accuracy focused tests for judicial exam preparation.',
    price: '₹79',
    category: 'Court',
    featured: true,
  },
  {
    id: 'banking-exam',
    title: 'Banking Exam Mocks',
    description: 'IBPS, SBI, RBI typing tests with real exam patterns.',
    price: '₹79',
    category: 'Banking',
    featured: false,
  },
  {
    id: 'junior-assistant',
    title: 'Junior Assistant Mocks',
    description: 'Practice for Junior Assistant typing with accurate exam conditions.',
    price: '₹79',
    category: 'Govt',
    featured: false,
  },
  {
    id: 'superintendent',
    title: 'Superintendent Mocks',
    description: 'Excel in Superintendent typing with exam-like practice sessions.',
    price: '₹79',
    category: 'Govt',
    featured: false,
  },
  {
    id: 'allahabad-high-court',
    title: 'Allahabad High Court Mocks',
    description: 'Prepare with legal passages for High Court typing examinations.',
    price: '₹79',
    category: 'Court',
    featured: false,
  },
  {
    id: 'up-police',
    title: 'UP Police Mocks',
    description: 'Practice for UP Police typing test with real exam patterns.',
    price: '₹79',
    category: 'Police',
    featured: true,
  },
  {
    id: 'bihar-police',
    title: 'Bihar Police Mocks',
    description: 'Bihar Police typing test preparation with exam-like passages.',
    price: '₹79',
    category: 'Police',
    featured: false,
  },
  {
    id: 'aiims-crc',
    title: 'AIIMS CRC Mocks',
    description: 'Practice with medical terminology for AIIMS CRC typing test.',
    price: '₹79',
    category: 'Medical',
    featured: false,
  },
  {
    id: 'all-access-pass',
    title: 'All Access Pass',
    description: 'Unlimited access to all courses for 1 year.',
    price: '₹299',
    category: 'Bundle',
    featured: true,
  }
];

module.exports = {
  coursesData
};
