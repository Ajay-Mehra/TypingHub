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
  { id: 'ssc-cgl', name: 'SSC CGL DEST Typing Test', group: 'SSC' },
  { id: 'ssc-chsl', name: 'SSC CHSL Typing Test', group: 'SSC' },
  { id: 'kvs-nvs', name: 'KVS / NVS JSA Typing Test', group: 'SSC' },
  { id: 'epfo-ssa', name: 'EPFO SSA Skill Test', group: 'SSC' },

  // Railway Syllabus
  { id: 'rrb-ntpc', name: 'RRB NTPC Typing Skill Test', group: 'Railway' },

  // High Courts & Judiciary
  { id: 'supreme-court-jca', name: 'Supreme Court JCA Typing Test', group: 'Courts' },
  { id: 'allahabad-high-court', name: 'Allahabad High Court Typing Test', group: 'Courts' },
  { id: 'delhi-high-court', name: 'Delhi High Court Typing Test', group: 'Courts' },
  { id: 'patna-high-court', name: 'Patna High Court Assistant Test', group: 'Courts' },
  { id: 'rajasthan-high-court', name: 'Rajasthan High Court Clerk Test', group: 'Courts' },
  { id: 'punjab-haryana-high-court', name: 'Punjab & Haryana High Court Test', group: 'Courts' },
  { id: 'mp-high-court', name: 'MP High Court AG-III Test', group: 'Courts' },
  { id: 'bombay-high-court', name: 'Bombay High Court Clerk Test', group: 'Courts' },
  { id: 'district-court', name: 'District Court Legal Typing Test', group: 'Courts' },
  { id: 'junior-court-assistant', name: 'Junior Court Assistant DEST', group: 'Courts' },

  // State & Police Examinations
  { id: 'up-police', name: 'UP Police Typing Test', group: 'State / Police' },
  { id: 'bihar-police', name: 'Bihar Police Typing Test', group: 'State / Police' },
  { id: 'delhi-police-hcm', name: 'Delhi Police HCM Typing Test', group: 'State / Police' },
  { id: 'upsssc-ja', name: 'UPSSSC Junior Assistant Typing Test', group: 'State / Police' },
  { id: 'rsmssb-ldc', name: 'RSMSSB / RSSB LDC Typing Test', group: 'State / Police' },
  { id: 'mp-cpct', name: 'MP CPCT Typing Test', group: 'State / Police' },
  { id: 'psssb-clerk', name: 'PSSSB Clerk Typing Test', group: 'State / Police' },
  { id: 'junior-assistant', name: 'Junior Assistant Typing Test', group: 'State / Police' },
  { id: 'superintendent', name: 'Superintendent Typing Test', group: 'State / Police' },

  // General & Certificate
  { id: 'banking-exam', name: 'Banking Exams Typing Test (IBPS / SBI)', group: 'Other' },
  { id: 'aiims-crc', name: 'AIIMS CRC & DEO Typing Test', group: 'Other' },
  { id: 'typing-test', name: 'General Typing Test', group: 'Other' },
  { id: 'certificate-test', name: 'Typing Certificate Test', group: 'Other' },
  { id: 'create-test', name: 'Custom / Create Test', group: 'Other' }
];

export const COURSE_CATEGORIES: CourseCategory[] = [
  { id: 'complete-typing-course', name: 'Complete Typing Course — Level 30' },
  { id: 'ssc-cgl-course', name: 'SSC CGL Typing Course' },
  { id: 'ssc-chsl-course', name: 'SSC CHSL Typing Course' },
  { id: 'rrb-ntpc-course', name: 'RRB NTPC Typing Course' },
  { id: 'junior-court-assistant-course', name: 'Supreme Court JCA Typing Course' },
  { id: 'allahabad-high-court-course', name: 'Allahabad High Court Typing Course' },
  { id: 'delhi-police-hcm-course', name: 'Delhi Police HCM Typing Course' },
  { id: 'up-police-course', name: 'UP Police Typing Course' },
  { id: 'bihar-police-course', name: 'Bihar Police Typing Course' },
  { id: 'epfo-ssa-course', name: 'EPFO SSA Typing Course' },
  { id: 'kvs-nvs-course', name: 'KVS / NVS Typing Course' },
  { id: 'mp-cpct-course', name: 'MP CPCT Typing Course' },
  { id: 'aiims-crc-course', name: 'AIIMS CRC Typing Course' },
  { id: 'banking-exam-course', name: 'Banking Exams Typing Course' },
  { id: 'junior-assistant-course', name: 'Junior Assistant Typing Course' },
  { id: 'superintendent-course', name: 'Superintendent Typing Course' }
];

export const CATEGORY_DISPLAY_NAMES: { [key: string]: string } = {
  // Test categories (both kebab, short and full title keys)
  'create-test': 'Custom / Create Test',
  'Create Test': 'Custom / Create Test',
  'Custom / Create Test': 'Custom / Create Test',
  'typing-test': 'General Typing Test',
  'Typing Test': 'General Typing Test',
  'General Typing Test': 'General Typing Test',
  'ssc-cgl': 'SSC CGL DEST Typing Test',
  'SSC CGL': 'SSC CGL DEST Typing Test',
  'SSC CGL Tier-II': 'SSC CGL DEST Typing Test',
  'SSC CGL DEST Typing Test': 'SSC CGL DEST Typing Test',
  'ssc-chsl': 'SSC CHSL Typing Test',
  'SSC CHSL': 'SSC CHSL Typing Test',
  'SSC CHSL Tier-II': 'SSC CHSL Typing Test',
  'SSC CHSL Typing Test': 'SSC CHSL Typing Test',
  'rrb-ntpc': 'RRB NTPC Typing Skill Test',
  'RRB NTPC': 'RRB NTPC Typing Skill Test',
  'RRB NTPC Typing Skill Test': 'RRB NTPC Typing Skill Test',
  'junior-assistant': 'Junior Assistant Typing Test',
  'Junior Assistant': 'Junior Assistant Typing Test',
  'Junior Assistant Typing Test': 'Junior Assistant Typing Test',
  'superintendent': 'Superintendent Typing Test',
  'Superintendent': 'Superintendent Typing Test',
  'Superintendent Typing Test': 'Superintendent Typing Test',
  'junior-court-assistant': 'Junior Court Assistant DEST',
  'Junior Court Assistant': 'Junior Court Assistant DEST',
  'Junior Court Assistant DEST': 'Junior Court Assistant DEST',
  'certificate-test': 'Typing Certificate Test',
  'Certificate Test': 'Typing Certificate Test',
  'Typing Certificate Test': 'Typing Certificate Test',
  'up-police': 'UP Police Typing Test',
  'UP Police': 'UP Police Typing Test',
  'UP Police ASI / Clerk': 'UP Police Typing Test',
  'UP Police Typing Test': 'UP Police Typing Test',
  'bihar-police': 'Bihar Police Typing Test',
  'Bihar Police': 'Bihar Police Typing Test',
  'Bihar Police Typist': 'Bihar Police Typing Test',
  'Bihar Police Typing Test': 'Bihar Police Typing Test',
  'aiims-crc': 'AIIMS CRC & DEO Typing Test',
  'AIIMS CRC': 'AIIMS CRC & DEO Typing Test',
  'AIIMS CRC Typist': 'AIIMS CRC & DEO Typing Test',
  'AIIMS CRC & DEO Typing Test': 'AIIMS CRC & DEO Typing Test',
  'allahabad-high-court': 'Allahabad High Court Typing Test',
  'Allahabad High Court': 'Allahabad High Court Typing Test',
  'Allahabad High Court (AHC)': 'Allahabad High Court Typing Test',
  'Allahabad High Court Typing Test': 'Allahabad High Court Typing Test',
  'kvs-nvs': 'KVS / NVS JSA Typing Test',
  'KVS / NVS': 'KVS / NVS JSA Typing Test',
  'KVS': 'KVS / NVS JSA Typing Test',
  'KVS / NVS (LDC / JSA)': 'KVS / NVS JSA Typing Test',
  'KVS / NVS JSA Typing Test': 'KVS / NVS JSA Typing Test',
  'delhi-police-hcm': 'Delhi Police HCM Typing Test',
  'Delhi Police HCM': 'Delhi Police HCM Typing Test',
  'Delhi Police HCM Typing Test': 'Delhi Police HCM Typing Test',
  'epfo-ssa': 'EPFO SSA Skill Test',
  'EPFO SSA': 'EPFO SSA Skill Test',
  'EPFO SSA Skill Test': 'EPFO SSA Skill Test',
  'rsmssb-ldc': 'RSMSSB / RSSB LDC Typing Test',
  'RSMSSB LDC': 'RSMSSB / RSSB LDC Typing Test',
  'RSSB / RSMSSB LDC': 'RSMSSB / RSSB LDC Typing Test',
  'RSMSSB / RSSB LDC Typing Test': 'RSMSSB / RSSB LDC Typing Test',
  'upsssc-ja': 'UPSSSC Junior Assistant Typing Test',
  'UPSSSC Junior Assistant': 'UPSSSC Junior Assistant Typing Test',
  'UPSSSC Junior Assistant (UP)': 'UPSSSC Junior Assistant Typing Test',
  'UPSSSC Junior Assistant Typing Test': 'UPSSSC Junior Assistant Typing Test',
  'mp-cpct': 'MP CPCT Typing Test',
  'MP CPCT': 'MP CPCT Typing Test',
  'MP PEB / CPCT': 'MP CPCT Typing Test',
  'MP PEB / CPCT (MP)': 'MP CPCT Typing Test',
  'MP CPCT Typing Test': 'MP CPCT Typing Test',
  'psssb-clerk': 'PSSSB Clerk Typing Test',
  'PSSSB Clerk': 'PSSSB Clerk Typing Test',
  'Punjab SSSC / PSSSB Clerk': 'PSSSB Clerk Typing Test',
  'PSSSB Clerk Typing Test': 'PSSSB Clerk Typing Test',
  'district-court': 'District Court Legal Typing Test',
  'District Court': 'District Court Legal Typing Test',
  'District Court Legal Typing': 'District Court Legal Typing Test',
  'District Court Legal Typing Test': 'District Court Legal Typing Test',
  'supreme-court-jca': 'Supreme Court JCA Typing Test',
  'Supreme Court JCA': 'Supreme Court JCA Typing Test',
  'supreme-court': 'Supreme Court JCA Typing Test',
  'Supreme Court': 'Supreme Court JCA Typing Test',
  'Supreme Court JCA Typing Test': 'Supreme Court JCA Typing Test',
  'delhi-high-court': 'Delhi High Court Typing Test',
  'Delhi High Court': 'Delhi High Court Typing Test',
  'Delhi High Court (DHC)': 'Delhi High Court Typing Test',
  'Delhi High Court Typing Test': 'Delhi High Court Typing Test',
  'patna-high-court': 'Patna High Court Assistant Test',
  'Patna High Court': 'Patna High Court Assistant Test',
  'Patna High Court Assistant Test': 'Patna High Court Assistant Test',
  'rajasthan-high-court': 'Rajasthan High Court Clerk Test',
  'Rajasthan High Court': 'Rajasthan High Court Clerk Test',
  'Rajasthan High Court (RHC)': 'Rajasthan High Court Clerk Test',
  'Rajasthan High Court Clerk Test': 'Rajasthan High Court Clerk Test',
  'punjab-haryana-high-court': 'Punjab & Haryana High Court Test',
  'Punjab & Haryana High Court': 'Punjab & Haryana High Court Test',
  'Punjab & Haryana High Court (PHHC)': 'Punjab & Haryana High Court Test',
  'Punjab & Haryana High Court Test': 'Punjab & Haryana High Court Test',
  'mp-high-court': 'MP High Court AG-III Test',
  'MP High Court': 'MP High Court AG-III Test',
  'MP High Court (MPH)': 'MP High Court AG-III Test',
  'MP High Court AG-III Test': 'MP High Court AG-III Test',
  'bombay-high-court': 'Bombay High Court Clerk Test',
  'Bombay High Court': 'Bombay High Court Clerk Test',
  'Bombay High Court (BHC)': 'Bombay High Court Clerk Test',
  'Bombay High Court Clerk Test': 'Bombay High Court Clerk Test',
  'banking-exam': 'Banking Exams Typing Test (IBPS / SBI)',
  'Banking Exam': 'Banking Exams Typing Test (IBPS / SBI)',
  'Banking Exams': 'Banking Exams Typing Test (IBPS / SBI)',
  'Banking Exams Typing Test (IBPS / SBI)': 'Banking Exams Typing Test (IBPS / SBI)',

  // Course categories
  'ssc-cgl-course': 'SSC CGL Typing Course',
  'SSC CGL Course': 'SSC CGL Typing Course',
  'SSC CGL Typing Course': 'SSC CGL Typing Course',
  'ssc-chsl-course': 'SSC CHSL Typing Course',
  'SSC CHSL Course': 'SSC CHSL Typing Course',
  'SSC CHSL Typing Course': 'SSC CHSL Typing Course',
  'rrb-ntpc-course': 'RRB NTPC Typing Course',
  'RRB NTPC Course': 'RRB NTPC Typing Course',
  'RRB NTPC Typing Course': 'RRB NTPC Typing Course',
  'junior-assistant-course': 'Junior Assistant Typing Course',
  'Junior Assistant Course': 'Junior Assistant Typing Course',
  'Junior Assistant Typing Course': 'Junior Assistant Typing Course',
  'superintendent-course': 'Superintendent Typing Course',
  'Superintendent Course': 'Superintendent Typing Course',
  'Superintendent Typing Course': 'Superintendent Typing Course',
  'junior-court-assistant-course': 'Supreme Court JCA Typing Course',
  'Junior Court Assistant Course': 'Supreme Court JCA Typing Course',
  'Supreme Court JCA Typing Course': 'Supreme Court JCA Typing Course',
  'Supreme Court JCA Course': 'Supreme Court JCA Typing Course',
  'up-police-course': 'UP Police Typing Course',
  'UP Police Course': 'UP Police Typing Course',
  'UP Police Typing Course': 'UP Police Typing Course',
  'bihar-police-course': 'Bihar Police Typing Course',
  'Bihar Police Course': 'Bihar Police Typing Course',
  'Bihar Police Typing Course': 'Bihar Police Typing Course',
  'aiims-crc-course': 'AIIMS CRC Typing Course',
  'AIIMS CRC Course': 'AIIMS CRC Typing Course',
  'AIIMS CRC Typing Course': 'AIIMS CRC Typing Course',
  'allahabad-high-court-course': 'Allahabad High Court Typing Course',
  'Allahabad High Court Course': 'Allahabad High Court Typing Course',
  'Allahabad High Court Typing Course': 'Allahabad High Court Typing Course',
  'complete-typing-course': 'Complete Typing Course — Level 30',
  'Complete Typing Course': 'Complete Typing Course — Level 30',
  'Complete Typing Course — Level 30': 'Complete Typing Course — Level 30',
  'complete-typing': 'Complete Typing Course — Level 30',
  'level-30': 'Complete Typing Course — Level 30',
  'Level 30': 'Complete Typing Course — Level 30',
  'delhi-police-hcm-course': 'Delhi Police HCM Typing Course',
  'Delhi Police HCM Course': 'Delhi Police HCM Typing Course',
  'Delhi Police HCM Typing Course': 'Delhi Police HCM Typing Course',
  'epfo-ssa-course': 'EPFO SSA Typing Course',
  'EPFO SSA Course': 'EPFO SSA Typing Course',
  'EPFO SSA Typing Course': 'EPFO SSA Typing Course',
  'kvs-nvs-course': 'KVS / NVS Typing Course',
  'KVS / NVS Course': 'KVS / NVS Typing Course',
  'KVS / NVS Typing Course': 'KVS / NVS Typing Course',
  'mp-cpct-course': 'MP CPCT Typing Course',
  'MP CPCT Course': 'MP CPCT Typing Course',
  'MP CPCT Typing Course': 'MP CPCT Typing Course',
  'banking-exam-course': 'Banking Exams Typing Course',
  'Banking Exams Typing Course': 'Banking Exams Typing Course',
  'Banking Exam Course': 'Banking Exams Typing Course',
  'Banking Exams Course': 'Banking Exams Typing Course'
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
  'complete-typing-course': 'complete-typing',
  'delhi-police-hcm-course': 'delhi-police-hcm',
  'epfo-ssa-course': 'epfo-ssa',
  'kvs-nvs-course': 'kvs-nvs',
  'mp-cpct-course': 'mp-cpct',
  'banking-exam-course': 'banking-exam',
  'supreme-court-course': 'supreme-court'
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

export const CATEGORY_ALIASES: Record<string, string[]> = {
  // Tests (Strictly separate from Courses)
  'ssc-cgl': ['ssc-cgl', 'SSC CGL', 'SSC CGL Tier-II', 'SSC CGL DEST', 'SSC CGL DEST Typing Test'],
  'ssc-chsl': ['ssc-chsl', 'SSC CHSL', 'SSC CHSL Tier-II', 'SSC CHSL Typing Test'],
  'rrb-ntpc': ['rrb-ntpc', 'RRB NTPC', 'RRB NTPC Typing Test', 'RRB NTPC Typing Skill Test'],
  'junior-court-assistant': ['junior-court-assistant', 'Junior Court Assistant', 'Junior Court Assistant DEST', 'supreme-court-jca', 'Supreme Court JCA', 'supreme-court', 'Supreme Court'],
  'supreme-court-jca': ['supreme-court-jca', 'Supreme Court JCA', 'Supreme Court JCA Typing Test', 'junior-court-assistant', 'Junior Court Assistant', 'supreme-court', 'Supreme Court'],
  'supreme-court': ['supreme-court', 'Supreme Court', 'Supreme Court JCA', 'Supreme Court JCA Typing Test', 'junior-court-assistant', 'Junior Court Assistant'],
  'allahabad-high-court': ['allahabad-high-court', 'Allahabad High Court', 'Allahabad High Court (AHC)', 'Allahabad High Court Typing Test'],
  'delhi-police-hcm': ['delhi-police-hcm', 'Delhi Police HCM', 'Delhi Police', 'Delhi Police HCM Typing Test'],
  'up-police': ['up-police', 'UP Police', 'UP Police ASI / Clerk', 'UP Police Typing Test', 'UP Police Computer Operator'],
  'bihar-police': ['bihar-police', 'Bihar Police', 'Bihar Police Typist', 'Bihar Police Typing Test'],
  'epfo-ssa': ['epfo-ssa', 'EPFO SSA', 'EPFO', 'EPFO SSA Skill Test', 'EPFO SSA Typing Test'],
  'kvs-nvs': ['kvs-nvs', 'KVS / NVS', 'KVS', 'KVS / NVS (LDC / JSA)', 'KVS / NVS JSA Typing Test'],
  'mp-cpct': ['mp-cpct', 'MP CPCT', 'MP PEB / CPCT (MP)', 'MP CPCT Typing Test'],
  'aiims-crc': ['aiims-crc', 'AIIMS CRC', 'AIIMS CRC Typist', 'AIIMS CRC & DEO Typing Test'],
  'banking-exam': ['banking-exam', 'Banking Exam', 'Banking Exams', 'Banking Exams (IBPS / SBI / RBI)', 'Banking Exams Typing Test'],
  'junior-assistant': ['junior-assistant', 'Junior Assistant', 'Junior Assistant Typing Test'],
  'superintendent': ['superintendent', 'Superintendent', 'Superintendent Typing Test'],
  'typing-test': ['typing-test', 'Typing Test', 'General Typing Test'],
  'certificate-test': ['certificate-test', 'Certificate Test', 'Typing Certificate Test'],
  'create-test': ['create-test', 'Create Test', 'Custom / Create Test'],
  'bombay-high-court': ['bombay-high-court', 'Bombay High Court', 'Bombay High Court Clerk Test'],
  'delhi-high-court': ['delhi-high-court', 'Delhi High Court', 'Delhi High Court (DHC)', 'Delhi High Court Typing Test'],
  'district-court': ['district-court', 'District Court', 'District Court Legal Typing Test', 'District & Sessions Court Typing Test'],
  'patna-high-court': ['patna-high-court', 'Patna High Court', 'Patna High Court Assistant Test'],
  'punjab-haryana-high-court': ['punjab-haryana-high-court', 'Punjab & Haryana High Court', 'Punjab & Haryana HC', 'Punjab & Haryana High Court Test'],
  'rajasthan-high-court': ['rajasthan-high-court', 'Rajasthan High Court', 'Rajasthan High Court (RHC)', 'Rajasthan High Court Clerk Test'],
  'mp-high-court': ['mp-high-court', 'MP High Court', 'MP High Court (MPH)', 'MP High Court AG-III Test'],
  'psssb-clerk': ['psssb-clerk', 'PSSSB Clerk', 'Punjab SSSC / PSSSB Clerk', 'PSSSB Clerk Typing Test'],
  'rsmssb-ldc': ['rsmssb-ldc', 'RSMSSB LDC', 'RSSB / RSMSSB LDC (Rajasthan)', 'RSMSSB / RSSB LDC Typing Test'],
  'upsssc-ja': ['upsssc-ja', 'UPSSSC Junior Assistant', 'UPSSSC Junior Assistant (UP)', 'UPSSSC Junior Assistant Typing Test'],

  // Courses (Strictly separate from Tests - only match course tags)
  'ssc-cgl-course': ['ssc-cgl-course', 'SSC CGL Course', 'SSC CGL Typing Course'],
  'ssc-chsl-course': ['ssc-chsl-course', 'SSC CHSL Course', 'SSC CHSL Typing Course'],
  'rrb-ntpc-course': ['rrb-ntpc-course', 'RRB NTPC Course', 'RRB NTPC Typing Course'],
  'junior-court-assistant-course': ['junior-court-assistant-course', 'Junior Court Assistant Course', 'Supreme Court JCA Course', 'Supreme Court JCA Typing Course', 'supreme-court-course'],
  'allahabad-high-court-course': ['allahabad-high-court-course', 'Allahabad High Court Course', 'Allahabad High Court Typing Course'],
  'delhi-police-hcm-course': ['delhi-police-hcm-course', 'Delhi Police HCM Course', 'Delhi Police HCM Typing Course'],
  'up-police-course': ['up-police-course', 'UP Police Course', 'UP Police Typing Course'],
  'bihar-police-course': ['bihar-police-course', 'Bihar Police Course', 'Bihar Police Typing Course'],
  'epfo-ssa-course': ['epfo-ssa-course', 'EPFO SSA Course', 'EPFO SSA Typing Course'],
  'kvs-nvs-course': ['kvs-nvs-course', 'KVS / NVS Course', 'KVS / NVS Typing Course'],
  'mp-cpct-course': ['mp-cpct-course', 'MP CPCT Course', 'MP CPCT Typing Course'],
  'aiims-crc-course': ['aiims-crc-course', 'AIIMS CRC Course', 'AIIMS CRC Typing Course'],
  'banking-exam-course': ['banking-exam-course', 'Banking Exams Course', 'Banking Exams Typing Course', 'Banking Exam Course'],
  'junior-assistant-course': ['junior-assistant-course', 'Junior Assistant Course', 'Junior Assistant Typing Course'],
  'superintendent-course': ['superintendent-course', 'Superintendent Course', 'Superintendent Typing Course'],
  'complete-typing-course': [
    'complete-typing-course',
    'Complete Typing Course',
    'Complete Typing Course — Level 30',
    'complete-typing',
    'level-30',
    'Level 30'
  ]
};

export const passageMatchesCategory = (testTypes: string[] | undefined, filterCatId: string): boolean => {
  if (!testTypes || !Array.isArray(testTypes) || !filterCatId) return false;
  
  const normalize = (s: string) => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  
  const targetNorm = normalize(filterCatId);
  const targetDisplayNorm = normalize(CATEGORY_DISPLAY_NAMES[filterCatId] || '');
  
  const allowed = new Set<string>();
  if (targetNorm) allowed.add(targetNorm);
  if (targetDisplayNorm) allowed.add(targetDisplayNorm);
  
  // Add strict category aliases (strictly partitioned, no cross-matching)
  if (CATEGORY_ALIASES[filterCatId]) {
    CATEGORY_ALIASES[filterCatId].forEach(a => allowed.add(normalize(a)));
  }

  return testTypes.some(t => {
    const tNorm = normalize(t);
    const tDisplayNorm = normalize(CATEGORY_DISPLAY_NAMES[t] || '');
    return allowed.has(tNorm) || (tDisplayNorm && allowed.has(tDisplayNorm));
  });
};
