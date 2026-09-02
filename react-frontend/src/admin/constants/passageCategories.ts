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
  { id: 'banking-exam', name: 'Banking Exams (IBPS / SBI / RBI)', group: 'Other' },
  { id: 'aiims-crc', name: 'AIIMS CRC Typist', group: 'Other' },
  { id: 'typing-test', name: 'General Typing Test', group: 'Other' },
  { id: 'certificate-test', name: 'Certificate Test', group: 'Other' },
  { id: 'create-test', name: 'Create Test', group: 'Other' }
];

export const COURSE_CATEGORIES: CourseCategory[] = [
  { id: 'complete-typing-course', name: 'Complete Typing Course' },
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
  // Test categories (both kebab and legacy/alternate title keys)
  'create-test': 'Create Test',
  'Create Test': 'Create Test',
  'typing-test': 'General Typing Test',
  'Typing Test': 'General Typing Test',
  'General Typing Test': 'General Typing Test',
  'ssc-cgl': 'SSC CGL Tier-II',
  'SSC CGL': 'SSC CGL Tier-II',
  'SSC CGL Tier-II': 'SSC CGL Tier-II',
  'ssc-chsl': 'SSC CHSL Tier-II',
  'SSC CHSL': 'SSC CHSL Tier-II',
  'SSC CHSL Tier-II': 'SSC CHSL Tier-II',
  'rrb-ntpc': 'RRB NTPC',
  'RRB NTPC': 'RRB NTPC',
  'junior-assistant': 'Junior Assistant',
  'Junior Assistant': 'Junior Assistant',
  'superintendent': 'Superintendent',
  'Superintendent': 'Superintendent',
  'junior-court-assistant': 'Supreme Court JCA',
  'Junior Court Assistant': 'Supreme Court JCA',
  'certificate-test': 'Certificate Test',
  'Certificate Test': 'Certificate Test',
  'up-police': 'UP Police ASI / Clerk',
  'UP Police': 'UP Police ASI / Clerk',
  'UP Police ASI / Clerk': 'UP Police ASI / Clerk',
  'bihar-police': 'Bihar Police Typist',
  'Bihar Police': 'Bihar Police Typist',
  'Bihar Police Typist': 'Bihar Police Typist',
  'aiims-crc': 'AIIMS CRC Typist',
  'AIIMS CRC': 'AIIMS CRC Typist',
  'AIIMS CRC Typist': 'AIIMS CRC Typist',
  'allahabad-high-court': 'Allahabad High Court (AHC)',
  'Allahabad High Court': 'Allahabad High Court (AHC)',
  'Allahabad High Court (AHC)': 'Allahabad High Court (AHC)',
  'kvs-nvs': 'KVS / NVS (LDC / JSA)',
  'KVS / NVS': 'KVS / NVS (LDC / JSA)',
  'KVS': 'KVS / NVS (LDC / JSA)',
  'KVS / NVS (LDC / JSA)': 'KVS / NVS (LDC / JSA)',
  'delhi-police-hcm': 'Delhi Police HCM',
  'Delhi Police HCM': 'Delhi Police HCM',
  'epfo-ssa': 'EPFO SSA',
  'EPFO SSA': 'EPFO SSA',
  'rsmssb-ldc': 'RSSB / RSMSSB LDC (Rajasthan)',
  'RSMSSB LDC': 'RSSB / RSMSSB LDC (Rajasthan)',
  'RSSB / RSMSSB LDC': 'RSSB / RSMSSB LDC (Rajasthan)',
  'upsssc-ja': 'UPSSSC Junior Assistant (UP)',
  'UPSSSC Junior Assistant': 'UPSSSC Junior Assistant (UP)',
  'UPSSSC Junior Assistant (UP)': 'UPSSSC Junior Assistant (UP)',
  'mp-cpct': 'MP PEB / CPCT (MP)',
  'MP CPCT': 'MP PEB / CPCT (MP)',
  'MP PEB / CPCT': 'MP PEB / CPCT (MP)',
  'MP PEB / CPCT (MP)': 'MP PEB / CPCT (MP)',
  'psssb-clerk': 'Punjab SSSC / PSSSB Clerk',
  'PSSSB Clerk': 'Punjab SSSC / PSSSB Clerk',
  'Punjab SSSC / PSSSB Clerk': 'Punjab SSSC / PSSSB Clerk',
  'district-court': 'District Court Legal Typing',
  'District Court': 'District Court Legal Typing',
  'District Court Legal Typing': 'District Court Legal Typing',
  'supreme-court-jca': 'Supreme Court JCA',
  'Supreme Court JCA': 'Supreme Court JCA',
  'supreme-court': 'Supreme Court JCA',
  'Supreme Court': 'Supreme Court JCA',
  'delhi-high-court': 'Delhi High Court (DHC)',
  'Delhi High Court': 'Delhi High Court (DHC)',
  'Delhi High Court (DHC)': 'Delhi High Court (DHC)',
  'patna-high-court': 'Patna High Court',
  'Patna High Court': 'Patna High Court',
  'rajasthan-high-court': 'Rajasthan High Court (RHC)',
  'Rajasthan High Court': 'Rajasthan High Court (RHC)',
  'Rajasthan High Court (RHC)': 'Rajasthan High Court (RHC)',
  'punjab-haryana-high-court': 'Punjab & Haryana High Court (PHHC)',
  'Punjab & Haryana High Court': 'Punjab & Haryana High Court (PHHC)',
  'Punjab & Haryana High Court (PHHC)': 'Punjab & Haryana High Court (PHHC)',
  'mp-high-court': 'MP High Court (MPH)',
  'MP High Court': 'MP High Court (MPH)',
  'MP High Court (MPH)': 'MP High Court (MPH)',
  'bombay-high-court': 'Bombay High Court (BHC)',
  'Bombay High Court': 'Bombay High Court (BHC)',
  'Bombay High Court (BHC)': 'Bombay High Court (BHC)',
  'banking-exam': 'Banking Exams (IBPS / SBI / RBI)',
  'Banking Exam': 'Banking Exams (IBPS / SBI / RBI)',
  'Banking Exams': 'Banking Exams (IBPS / SBI / RBI)',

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
  'complete-typing-course': 'Complete Typing Course',
  'Complete Typing Course': 'Complete Typing Course',
  'complete-typing': 'Complete Typing Course',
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
  'ssc-cgl': ['ssc-cgl', 'SSC CGL', 'SSC CGL Tier-II'],
  'ssc-chsl': ['ssc-chsl', 'SSC CHSL', 'SSC CHSL Tier-II'],
  'rrb-ntpc': ['rrb-ntpc', 'RRB NTPC'],
  'junior-court-assistant': ['junior-court-assistant', 'Junior Court Assistant', 'supreme-court-jca', 'Supreme Court JCA', 'supreme-court', 'Supreme Court'],
  'supreme-court-jca': ['supreme-court-jca', 'Supreme Court JCA', 'junior-court-assistant', 'Junior Court Assistant', 'supreme-court', 'Supreme Court'],
  'supreme-court': ['supreme-court', 'Supreme Court', 'supreme-court-jca', 'Supreme Court JCA', 'junior-court-assistant', 'Junior Court Assistant'],
  'allahabad-high-court': ['allahabad-high-court', 'Allahabad High Court', 'Allahabad High Court (AHC)'],
  'delhi-police-hcm': ['delhi-police-hcm', 'Delhi Police HCM', 'Delhi Police'],
  'up-police': ['up-police', 'UP Police', 'UP Police ASI / Clerk'],
  'bihar-police': ['bihar-police', 'Bihar Police', 'Bihar Police Typist'],
  'epfo-ssa': ['epfo-ssa', 'EPFO SSA', 'EPFO'],
  'kvs-nvs': ['kvs-nvs', 'KVS / NVS', 'KVS', 'KVS / NVS (LDC / JSA)'],
  'mp-cpct': ['mp-cpct', 'MP CPCT', 'MP PEB / CPCT (MP)'],
  'aiims-crc': ['aiims-crc', 'AIIMS CRC', 'AIIMS CRC Typist'],
  'banking-exam': ['banking-exam', 'Banking Exam', 'Banking Exams', 'Banking Exams (IBPS / SBI / RBI)'],
  'junior-assistant': ['junior-assistant', 'Junior Assistant'],
  'superintendent': ['superintendent', 'Superintendent'],
  'typing-test': ['typing-test', 'Typing Test', 'General Typing Test'],
  'certificate-test': ['certificate-test', 'Certificate Test'],
  'create-test': ['create-test', 'Create Test'],
  'bombay-high-court': ['bombay-high-court', 'Bombay High Court'],
  'delhi-high-court': ['delhi-high-court', 'Delhi High Court'],
  'district-court': ['district-court', 'District Court'],
  'patna-high-court': ['patna-high-court', 'Patna High Court'],
  'punjab-haryana-high-court': ['punjab-haryana-high-court', 'Punjab & Haryana High Court', 'Punjab & Haryana HC'],
  'rajasthan-high-court': ['rajasthan-high-court', 'Rajasthan High Court'],
  'mp-high-court': ['mp-high-court', 'MP High Court'],
  'psssb-clerk': ['psssb-clerk', 'PSSSB Clerk'],
  'rsmssb-ldc': ['rsmssb-ldc', 'RSMSSB LDC'],
  'upsssc-ja': ['upsssc-ja', 'UPSSSC Junior Assistant'],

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
  'complete-typing-course': ['complete-typing-course', 'Complete Typing Course', 'complete-typing']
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
