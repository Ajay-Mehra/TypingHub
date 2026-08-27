// ============================================================================
// TYPINGHUB.IN — CENTRAL PASSAGE CATEGORIES SOURCE OF TRUTH
// Unified mapping between Exam Tests, Courses, Display Names, and Backend Keys
// ============================================================================

export interface TestCategory {
  id: string;
  name: string;
  group: 'SSC' | 'Railway' | 'Courts' | 'State / Police' | 'Other';
}

export interface CourseCategory {
  id: string;
  name: string;
}

export const TEST_CATEGORIES: TestCategory[] = [
  // SSC Syllabus
  { id: 'ssc-cgl', name: 'SSC CGL Tier-II', group: 'SSC' },
  { id: 'ssc-chsl', name: 'SSC CHSL Tier-II', group: 'SSC' },
  { id: 'kvs-nvs', name: 'KVS / NVS (LDC / JSA)', group: 'SSC' },
  { id: 'epfo-ssa', name: 'EPFO SSA', group: 'SSC' },

  // Railway Syllabus
  { id: 'rrb-ntpc', name: 'RRB NTPC', group: 'Railway' },

  // High Courts & Judiciary
  { id: 'allahabad-high-court', name: 'Allahabad High Court (AHC)', group: 'Courts' },
  { id: 'delhi-high-court', name: 'Delhi High Court (DHC)', group: 'Courts' },
  { id: 'supreme-court-jca', name: 'Supreme Court JCA', group: 'Courts' },
  { id: 'patna-high-court', name: 'Patna High Court', group: 'Courts' },
  { id: 'rajasthan-high-court', name: 'Rajasthan High Court (RHC)', group: 'Courts' },
  { id: 'punjab-haryana-high-court', name: 'Punjab & Haryana High Court (PHHC)', group: 'Courts' },
  { id: 'mp-high-court', name: 'MP High Court (MPH)', group: 'Courts' },
  { id: 'bombay-high-court', name: 'Bombay High Court (BHC)', group: 'Courts' },
  { id: 'district-court', name: 'District Court Legal Typing', group: 'Courts' },
  { id: 'junior-court-assistant', name: 'Junior Court Assistant', group: 'Courts' },

  // State & Police Examinations
  { id: 'up-police', name: 'UP Police ASI / Clerk', group: 'State / Police' },
  { id: 'bihar-police', name: 'Bihar Police Typist', group: 'State / Police' },
  { id: 'delhi-police-hcm', name: 'Delhi Police HCM', group: 'State / Police' },
  { id: 'upsssc-ja', name: 'UPSSSC Junior Assistant (UP)', group: 'State / Police' },
  { id: 'rsmssb-ldc', name: 'RSSB / RSMSSB LDC (Rajasthan)', group: 'State / Police' },
  { id: 'mp-cpct', name: 'MP PEB / CPCT (MP)', group: 'State / Police' },
  { id: 'psssb-clerk', name: 'Punjab SSSC / PSSSB Clerk', group: 'State / Police' },
  { id: 'junior-assistant', name: 'Junior Assistant', group: 'State / Police' },
  { id: 'superintendent', name: 'Superintendent', group: 'State / Police' },

  // General & Certificate
  { id: 'aiims-crc', name: 'AIIMS CRC Typist', group: 'Other' },
  { id: 'typing-test', name: 'General Typing Test', group: 'Other' },
  { id: 'certificate-test', name: 'Certificate Test', group: 'Other' },
  { id: 'create-test', name: 'Create Test', group: 'Other' }
];

export const COURSE_CATEGORIES: CourseCategory[] = [
  { id: 'complete-typing-course', name: 'Complete Typing Course (Full Master)' },
  { id: 'ssc-cgl-course', name: 'SSC CGL Course' },
  { id: 'ssc-chsl-course', name: 'SSC CHSL Course' },
  { id: 'rrb-ntpc-course', name: 'RRB NTPC Course' },
  { id: 'allahabad-high-court-course', name: 'Allahabad High Court Course' },
  { id: 'delhi-police-hcm-course', name: 'Delhi Police HCM Course' },
  { id: 'junior-assistant-course', name: 'Junior Assistant Course' },
  { id: 'superintendent-course', name: 'Superintendent Course' },
  { id: 'junior-court-assistant-course', name: 'Junior Court Assistant Course' },
  { id: 'up-police-course', name: 'UP Police Course' },
  { id: 'bihar-police-course', name: 'Bihar Police Course' },
  { id: 'aiims-crc-course', name: 'AIIMS CRC Course' },
  { id: 'epfo-ssa-course', name: 'EPFO SSA Course' },
  { id: 'kvs-nvs-course', name: 'KVS / NVS Course' },
  { id: 'mp-cpct-course', name: 'MP CPCT Course' }
];

export const CATEGORY_DISPLAY_NAMES: { [key: string]: string } = {
  'create-test': 'Create Test',
  'typing-test': 'General Typing Test',
  'ssc-cgl': 'SSC CGL Tier-II',
  'ssc-chsl': 'SSC CHSL Tier-II',
  'rrb-ntpc': 'RRB NTPC',
  'junior-assistant': 'Junior Assistant',
  'superintendent': 'Superintendent',
  'junior-court-assistant': 'Junior Court Assistant',
  'certificate-test': 'Certificate Test',
  'up-police': 'UP Police ASI / Clerk',
  'bihar-police': 'Bihar Police Typist',
  'aiims-crc': 'AIIMS CRC Typist',
  'allahabad-high-court': 'Allahabad High Court (AHC)',
  'kvs-nvs': 'KVS / NVS (LDC / JSA)',
  'delhi-police-hcm': 'Delhi Police HCM',
  'epfo-ssa': 'EPFO SSA',
  'rsmssb-ldc': 'RSSB / RSMSSB LDC (Rajasthan)',
  'upsssc-ja': 'UPSSSC Junior Assistant (UP)',
  'mp-cpct': 'MP PEB / CPCT (MP)',
  'psssb-clerk': 'Punjab SSSC / PSSSB Clerk',
  'district-court': 'District Court Legal Typing',
  'supreme-court-jca': 'Supreme Court JCA',
  'delhi-high-court': 'Delhi High Court (DHC)',
  'patna-high-court': 'Patna High Court',
  'rajasthan-high-court': 'Rajasthan High Court (RHC)',
  'punjab-haryana-high-court': 'Punjab & Haryana High Court (PHHC)',
  'mp-high-court': 'MP High Court (MPH)',
  'bombay-high-court': 'Bombay High Court (BHC)',
  'ssc-cgl-course': 'SSC CGL Course',
  'ssc-chsl-course': 'SSC CHSL Course',
  'rrb-ntpc-course': 'RRB NTPC Course',
  'junior-assistant-course': 'Junior Assistant Course',
  'superintendent-course': 'Superintendent Course',
  'junior-court-assistant-course': 'Junior Court Assistant Course',
  'up-police-course': 'UP Police Course',
  'bihar-police-course': 'Bihar Police Course',
  'aiims-crc-course': 'AIIMS CRC Course',
  'allahabad-high-court-course': 'Allahabad High Court Course',
  'complete-typing-course': 'Complete Typing Course',
  'complete-typing': 'Complete Typing Course',
  'delhi-police-hcm-course': 'Delhi Police HCM Course',
  'epfo-ssa-course': 'EPFO SSA Course',
  'kvs-nvs-course': 'KVS / NVS Course',
  'mp-cpct-course': 'MP CPCT Course'
};

export const COURSE_MAPPING: { [courseId: string]: string } = {
  'ssc-cgl-course': 'ssc-cgl',
  'ssc-chsl-course': 'ssc-chsl',
  'rrb-ntpc-course': 'rrb-ntpc',
  'junior-assistant-course': 'junior-assistant',
  'superintendent-course': 'superintendent',
  'junior-court-assistant-course': 'junior-court-assistant',
  'up-police-course': 'up-police',
  'bihar-police-course': 'bihar-police',
  'aiims-crc-course': 'aiims-crc',
  'allahabad-high-court-course': 'allahabad-high-court',
  'complete-typing-course': 'complete-typing'
};

export const getUniqueDisplayCategories = (testTypes: string[] | undefined): string[] => {
  if (!testTypes || !Array.isArray(testTypes)) return [];
  const displayNames = testTypes.map(cat => CATEGORY_DISPLAY_NAMES[cat] || cat);
  return Array.from(new Set(displayNames));
};

export const getKeysForDisplayName = (displayName: string): string[] => {
  const keys = Object.keys(CATEGORY_DISPLAY_NAMES).filter(k => CATEGORY_DISPLAY_NAMES[k] === displayName);
  return Array.from(new Set([...keys, displayName]));
};
