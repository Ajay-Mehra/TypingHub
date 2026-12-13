const mongoose = require('mongoose');
const Passage = require('../models/Passage');
const cache = require('../utils/cache');
const { publicError } = require('../utils/safeError');
const { decoratePassage } = require('../utils/passageMetadata');
const { passageSourceFields } = require('../utils/passageSource');
const { isGeneralCategory, isReservedPassage:isGeneralPassage, loadGeneralPractice } = require('../utils/generalPractice');
const {isReservedPassage:isCertificatePassage,CATEGORY:CERTIFICATE_BANK_CATEGORY} = require('../utils/certificateBank');
const {isReservedPassage:isNormalPassage,normalPracticeByCategory,loadBank,normalPracticeProfiles}=require('../utils/normalPractice');
const isReservedPassage = p => isGeneralPassage(p) || isCertificatePassage(p) || isNormalPassage(p);

// Validation helper functions
const validateTitle = (title) => {
  if (!title || typeof title !== 'string') {
    return { isValid: false, message: 'Title is required and must be a string' };
  }
  
  const trimmedTitle = title.trim();
  if (trimmedTitle.length === 0) {
    return { isValid: false, message: 'Title cannot be empty' };
  }
  
  if (trimmedTitle.length < 3) {
    return { isValid: false, message: 'Title must be at least 3 characters long' };
  }
  
  if (trimmedTitle.length > 200) {
    return { isValid: false, message: 'Title must be less than 200 characters' };
  }
  
  // Allow letters, numbers, spaces, hyphens, underscores, common punctuation
  // Apostrophes, colons, slashes, quotes, semicolons, ampersands are common in passage titles
  const invalidCharsRegex = /[<>{}[\]\\|`~@#$%^*+=]/;
  if (invalidCharsRegex.test(trimmedTitle)) {
    return { isValid: false, message: 'Title contains invalid characters (< > { } [ ] \\ | ` ~ @ # $ % ^ * + = are not allowed)' };
  }
  
  return { isValid: true, value: trimmedTitle };
};


const validateContent = (content) => {
  if (!content || typeof content !== 'string') {
    return { isValid: false, message: 'Content is required and must be a string' };
  }
  
  const trimmedContent = content.trim();
  if (trimmedContent.length === 0) {
    return { isValid: false, message: 'Content cannot be empty' };
  }
  
  if (trimmedContent.length < 10) {
    return { isValid: false, message: 'Content must be at least 10 characters long' };
  }
  
  if (trimmedContent.length > 5000) {
    return { isValid: false, message: 'Content must be less than 5000 characters' };
  }
  
  return { isValid: true, value: trimmedContent };
};

/**
 * Escapes regex metacharacters so a user-supplied value can be embedded in a
 * RegExp as a literal.
 *
 * sanitizeInput() strips XSS vectors but leaves regex syntax intact, so values
 * reaching `new RegExp()` below could inject a pattern: '(' throws and 500s the
 * endpoint, '.*' matches every document, and a nested quantifier such as
 * '(a+)+$' pins a CPU core per request.
 */
const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  
  // Remove excessive whitespace
  let sanitized = input.replace(/\s+/g, ' ').trim();
  
  // Remove potential XSS vectors (basic sanitization)
  sanitized = sanitized
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '');
  
  return sanitized;
};

// Valid passage categories for both tests and courses
const getValidCategories = () => [
  // Test categories (Title Case & Kebab Case for all 35 exams)
  'SSC CGL', 'ssc-cgl', 'SSC CGL DEST', 'SSC CGL DEST Typing Test', 'SSC CGL Tier-II',
  'SSC CHSL', 'ssc-chsl', 'SSC CHSL Typing Test', 'SSC CHSL Tier-II',
  'RRB NTPC', 'rrb-ntpc', 'RRB NTPC Typing Skill Test', 'RRB NTPC Typing Test',
  'Junior Assistant', 'junior-assistant', 'Junior Assistant Typing Test',
  'Junior Court Assistant', 'junior-court-assistant', 'Junior Court Assistant DEST',
  'Superintendent', 'superintendent', 'Superintendent Typing Test',
  'Certificate Test', 'certificate-test', 'Typing Certificate Test',
  'Typing Test', 'typing-test', 'General Typing Test',
  'Number Typing Test', 'number-typing-test',
  'UP Police', 'up-police', 'UP Police Typing Test', 'UP Police ASI / Clerk', 'UP Police Computer Operator',
  'Bihar Police', 'bihar-police', 'Bihar Police Typing Test', 'Bihar Police Typist',
  'AIIMS CRC', 'aiims-crc', 'AIIMS CRC & DEO Typing Test', 'AIIMS CRC Typist',
  'Allahabad High Court', 'allahabad-high-court', 'Allahabad High Court Typing Test', 'Allahabad High Court (AHC)',
  'KVS / NVS', 'kvs-nvs', 'KVS', 'KVS / NVS JSA Typing Test', 'KVS / NVS (LDC / JSA)',
  'Delhi Police HCM', 'delhi-police-hcm', 'Delhi Police HCM Typing Test',
  'EPFO SSA', 'epfo-ssa', 'EPFO SSA Skill Test', 'EPFO SSA Typing Test',
  'RSMSSB LDC', 'rsmssb-ldc', 'RSMSSB / RSSB LDC Typing Test', 'RSSB / RSMSSB LDC (Rajasthan)',
  'UPSSSC Junior Assistant', 'upsssc-ja', 'UPSSSC Junior Assistant Typing Test', 'UPSSSC Junior Assistant (UP)',
  'MP CPCT', 'mp-cpct', 'MP CPCT Typing Test', 'MP PEB / CPCT (MP)',
  'PSSSB Clerk', 'psssb-clerk', 'PSSSB Clerk Typing Test', 'Punjab SSSC / PSSSB Clerk',
  'District Court', 'district-court', 'District Court Legal Typing Test', 'District & Sessions Court Typing Test',
  'Supreme Court JCA', 'supreme-court-jca', 'Supreme Court JCA Typing Test',
  'Delhi High Court', 'delhi-high-court', 'Delhi High Court Typing Test', 'Delhi High Court (DHC)',
  'Patna High Court', 'patna-high-court', 'Patna High Court Assistant Test', 'Patna High Court Typing Test',
  'Rajasthan High Court', 'rajasthan-high-court', 'Rajasthan High Court Clerk Test', 'Rajasthan High Court (RHC)',
  'Punjab & Haryana High Court', 'punjab-haryana-high-court', 'Punjab & Haryana High Court Test', 'Punjab & Haryana HC',
  'MP High Court', 'mp-high-court', 'MP High Court AG-III Test', 'MP High Court (MPH)',
  'Bombay High Court', 'bombay-high-court', 'Bombay High Court Clerk Test', 'Bombay High Court (BHC)',
  'Banking Exam', 'banking-exam', 'Banking Exams', 'Banking Exams Typing Test', 'Banking Exams (IBPS / SBI / RBI)',
  'CAPF HCM', 'capf-hcm', 'CAPF HCM Typing Test',
  'DSSSB JJA', 'dsssb-jja', 'DSSSB JJA Typing Test',
  'DSSSB LDC', 'dsssb-ldc', 'DSSSB LDC Typing Test',
  'HPRCA Clerk', 'hprca-clerk', 'HPRCA JOA (IT) & Clerk Typing Test',
  'HP Court Clerk', 'hp-court-clerk', 'HP Court Clerk Typing Test',
  'Telangana Court Typist', 'telangana-court-typist', 'Telangana Court Typist Test',
  'AP Court Typist', 'ap-court-typist', 'AP Court Typist Test',
  'CSIR JSA', 'csir-jsa', 'CSIR JSA Typing Test',
  'EMRS JSA', 'emrs-jsa', 'EMRS JSA Typing Test',
  'WBPSC Clerkship', 'wbpsc-clerkship', 'WBPSC Clerkship Typing Test',
  'UKSSSC Junior Assistant', 'uksssc-ja', 'UKSSSC Junior Assistant Typing Test',
  'MP Police ASI', 'mp-police-asi', 'MP Police ASI Typing Test',
  'BSSC Inter Level', 'bssc-inter-level', 'BSSC Inter Level Typing Test',
  'Agniveer Clerk', 'agniveer-clerk', 'Agniveer Clerk Typing Test',

  // Course categories (Strictly separate from Tests)
  'SSC CGL Course', 'ssc-cgl-course', 'SSC CGL Typing Course',
  'SSC CHSL Course', 'ssc-chsl-course', 'SSC CHSL Typing Course',
  'RRB NTPC Course', 'rrb-ntpc-course', 'RRB NTPC Typing Course',
  'Junior Assistant Course', 'junior-assistant-course', 'Junior Assistant Typing Course',
  'Superintendent Course', 'superintendent-course', 'Superintendent Typing Course',
  'Junior Court Assistant Course', 'junior-court-assistant-course', 'Supreme Court JCA Typing Course', 'Supreme Court JCA Course', 'supreme-court-course',
  'UP Police Course', 'up-police-course', 'UP Police Typing Course',
  'Bihar Police Course', 'bihar-police-course', 'Bihar Police Typing Course',
  'AIIMS CRC Course', 'aiims-crc-course', 'AIIMS CRC Typing Course',
  'Allahabad High Court Course', 'allahabad-high-court-course', 'Allahabad High Court Typing Course',
  'Complete Typing Course', 'complete-typing-course', 'complete-typing',
  'Complete Typing Course — Level 30', 'level-30', 'Level 30',
  'Delhi Police HCM Course', 'delhi-police-hcm-course', 'Delhi Police HCM Typing Course',
  'EPFO SSA Course', 'epfo-ssa-course', 'EPFO SSA Typing Course',
  'KVS / NVS Course', 'kvs-nvs-course', 'KVS / NVS Typing Course',
  'MP CPCT Course', 'mp-cpct-course', 'MP CPCT Typing Course',
  'Banking Exams Course', 'banking-exam-course', 'Banking Exams Typing Course', 'Banking Exam Course',
  'CAPF HCM Course', 'capf-hcm-course', 'CAPF HCM Typing Course',
  'DSSSB JJA Course', 'dsssb-jja-course', 'DSSSB JJA Typing Course',
  'DSSSB LDC Course', 'dsssb-ldc-course', 'DSSSB LDC Typing Course',
  'HPRCA Clerk Course', 'hprca-clerk-course', 'HPRCA JOA (IT) & Clerk Typing Course',
  'HP Court Clerk Course', 'hp-court-clerk-course', 'HP Court Clerk Typing Course',
  'Telangana Court Typist Course', 'telangana-court-typist-course', 'Telangana District Court Typing Course',
  'AP Court Typist Course', 'ap-court-typist-course', 'AP District Court Typing Course',
  'CSIR JSA Course', 'csir-jsa-course', 'CSIR JSA Typing Course',
  'EMRS JSA Course', 'emrs-jsa-course', 'EMRS JSA Typing Course',
  'WBPSC Clerkship Course', 'wbpsc-clerkship-course', 'WBPSC Clerkship Typing Course',
  'RSMSSB LDC Course', 'rsmssb-ldc-course', 'RSMSSB LDC Typing Course',
  'UPSSSC JA Course', 'upsssc-ja-course', 'UPSSSC Junior Assistant Typing Course',
  'PSSSB Clerk Course', 'psssb-clerk-course', 'PSSSB Clerk Typing Course',
  'District Court Course', 'district-court-course', 'District Court Typing Course',
  'Delhi High Court Course', 'delhi-high-court-course', 'Delhi High Court Typing Course',
  'Patna High Court Course', 'patna-high-court-course', 'Patna High Court Typing Course',
  'Rajasthan High Court Course', 'rajasthan-high-court-course', 'Rajasthan High Court Typing Course',
  'Punjab & Haryana High Court Course', 'punjab-haryana-high-court-course', 'Punjab & Haryana High Court Typing Course',
  'Bombay High Court Course', 'bombay-high-court-course', 'Bombay High Court Typing Course',
  'MP High Court Course', 'mp-high-court-course', 'MP High Court Assistant Grade-III Hindi Typing Course',
  'UKSSSC JA Course', 'uksssc-ja-course', 'UKSSSC Junior Assistant Typing Course',
  'MP Police ASI Course', 'mp-police-asi-course', 'MP Police ASI Typing Course',
  'BSSC Inter Level Course', 'bssc-inter-level-course', 'BSSC Inter Level Typing Course',
  'Agniveer Clerk Course', 'agniveer-clerk-course', 'Agniveer Clerk Typing Course'
];

const CATEGORY_ALIAS_MAP = {
  // Tests (Strictly separate from Courses)
  'ssc-cgl': ['SSC CGL', 'ssc-cgl', 'SSC CGL Tier-II', 'SSC CGL DEST', 'SSC CGL DEST Typing Test'],
  'ssc-chsl': ['SSC CHSL', 'ssc-chsl', 'SSC CHSL Tier-II', 'SSC CHSL Typing Test'],
  'rrb-ntpc': ['RRB NTPC', 'rrb-ntpc', 'RRB NTPC Typing Test', 'RRB NTPC Typing Skill Test'],
  'junior-assistant': ['Junior Assistant', 'junior-assistant', 'Junior Assistant Typing Test'],
  'superintendent': ['Superintendent', 'superintendent', 'Superintendent Typing Test'],
  'junior-court-assistant': ['Junior Court Assistant', 'junior-court-assistant', 'Junior Court Assistant DEST', 'Supreme Court JCA', 'supreme-court-jca'],
  'supreme-court-jca': ['Supreme Court JCA', 'supreme-court-jca', 'Supreme Court JCA Typing Test', 'Junior Court Assistant', 'junior-court-assistant', 'supreme-court', 'Supreme Court'],
  'up-police': ['UP Police', 'up-police', 'UP Police ASI / Clerk', 'UP Police Typing Test', 'UP Police Computer Operator'],
  'bihar-police': ['Bihar Police', 'bihar-police', 'Bihar Police Typist', 'Bihar Police Typing Test'],
  'aiims-crc': ['AIIMS CRC', 'aiims-crc', 'AIIMS CRC Typist', 'AIIMS CRC & DEO Typing Test'],
  'allahabad-high-court': ['Allahabad High Court', 'allahabad-high-court', 'Allahabad High Court (AHC)', 'Allahabad High Court Typing Test'],
  'kvs-nvs': ['KVS / NVS', 'kvs-nvs', 'KVS', 'KVS JSA', 'KVS / NVS (LDC / JSA)', 'KVS / NVS JSA Typing Test'],
  'delhi-police-hcm': ['Delhi Police HCM', 'delhi-police-hcm', 'Delhi Police', 'Delhi Police HCM Typing Test'],
  'epfo-ssa': ['EPFO SSA', 'epfo-ssa', 'EPFO', 'EPFO SSA Skill Test', 'EPFO SSA Typing Test'],
  'rsmssb-ldc': ['RSMSSB LDC', 'rsmssb-ldc', 'RSSB / RSMSSB LDC (Rajasthan)', 'RSMSSB / RSSB LDC Typing Test'],
  'upsssc-ja': ['UPSSSC Junior Assistant', 'upsssc-ja', 'UPSSSC Junior Assistant (UP)', 'UPSSSC Junior Assistant Typing Test'],
  'mp-cpct': ['MP CPCT', 'mp-cpct', 'MP PEB / CPCT (MP)', 'MP CPCT Typing Test'],
  'psssb-clerk': ['PSSSB Clerk', 'psssb-clerk', 'Punjab SSSC / PSSSB Clerk', 'PSSSB Clerk Typing Test'],
  'district-court': ['District Court', 'district-court', 'District Court Legal Typing Test', 'District & Sessions Court Typing Test'],
  'delhi-high-court': ['Delhi High Court', 'delhi-high-court', 'Delhi High Court (DHC)', 'Delhi High Court Typing Test'],
  'patna-high-court': ['Patna High Court', 'patna-high-court', 'Patna High Court Assistant Test', 'Patna High Court Typing Test'],
  'rajasthan-high-court': ['Rajasthan High Court', 'rajasthan-high-court', 'Rajasthan High Court (RHC)', 'Rajasthan High Court Clerk Test'],
  'punjab-haryana-high-court': ['Punjab & Haryana High Court', 'punjab-haryana-high-court', 'Punjab & Haryana HC', 'Punjab & Haryana High Court Test'],
  'mp-high-court': ['MP High Court', 'mp-high-court', 'MP High Court (MPH)', 'MP High Court AG-III Test'],
  'bombay-high-court': ['Bombay High Court', 'bombay-high-court', 'Bombay High Court (BHC)', 'Bombay High Court Clerk Test'],
  'banking-exam': ['Banking Exam', 'banking-exam', 'Banking Exams', 'Banking Exams (IBPS / SBI / RBI)', 'Banking Exams Typing Test'],
  'typing-test': ['Typing Test', 'typing-test', 'general', 'General', 'General Typing Test'],
  'certificate-test': ['Certificate Test', 'certificate-test', 'Typing Certificate Test'],
  'create-test': ['Create Test', 'create-test', 'Custom / Create Test'],
  'capf-hcm': ['CAPF HCM', 'capf-hcm', 'CAPF HCM Typing Test'],
  'dsssb-jja': ['DSSSB JJA', 'dsssb-jja', 'DSSSB JJA Typing Test'],
  'dsssb-ldc': ['DSSSB LDC', 'dsssb-ldc', 'DSSSB LDC Typing Test'],
  'hprca-clerk': ['HPRCA Clerk', 'hprca-clerk', 'HPRCA JOA (IT) & Clerk Typing Test'],
  'hp-court-clerk': ['HP Court Clerk', 'hp-court-clerk', 'HP Court Clerk Typing Test'],
  'telangana-court-typist': ['Telangana Court Typist', 'telangana-court-typist', 'Telangana Court Typist Test'],
  'ap-court-typist': ['AP Court Typist', 'ap-court-typist', 'AP Court Typist Test'],
  'csir-jsa': ['CSIR JSA', 'csir-jsa', 'CSIR JSA Typing Test'],
  'emrs-jsa': ['EMRS JSA', 'emrs-jsa', 'EMRS JSA Typing Test'],
  'wbpsc-clerkship': ['WBPSC Clerkship', 'wbpsc-clerkship', 'WBPSC Clerkship Typing Test'],
  'uksssc-ja': ['UKSSSC Junior Assistant', 'uksssc-ja', 'UKSSSC Junior Assistant Typing Test'],
  'mp-police-asi': ['MP Police ASI', 'mp-police-asi', 'MP Police ASI Typing Test'],
  'bssc-inter-level': ['BSSC Inter Level', 'bssc-inter-level', 'BSSC Inter Level Typing Test'],
  'agniveer-clerk': ['Agniveer Clerk', 'agniveer-clerk', 'Agniveer Clerk Typing Test'],

  // Courses (Strictly separate from Tests)
  'ssc-cgl-course': ['SSC CGL Course', 'ssc-cgl-course', 'SSC CGL Typing Course'],
  'ssc-chsl-course': ['SSC CHSL Course', 'ssc-chsl-course', 'SSC CHSL Typing Course'],
  'rrb-ntpc-course': ['RRB NTPC Course', 'rrb-ntpc-course', 'RRB NTPC Typing Course'],
  'junior-assistant-course': ['Junior Assistant Course', 'junior-assistant-course', 'Junior Assistant Typing Course'],
  'superintendent-course': ['Superintendent Course', 'superintendent-course', 'Superintendent Typing Course'],
  'junior-court-assistant-course': ['Junior Court Assistant Course', 'junior-court-assistant-course', 'Supreme Court JCA Typing Course', 'Supreme Court JCA Course'],
  'up-police-course': ['UP Police Course', 'up-police-course', 'UP Police Typing Course'],
  'bihar-police-course': ['Bihar Police Course', 'bihar-police-course', 'Bihar Police Typing Course'],
  'aiims-crc-course': ['AIIMS CRC Course', 'aiims-crc-course', 'AIIMS CRC Typing Course'],
  'allahabad-high-court-course': ['Allahabad High Court Course', 'allahabad-high-court-course', 'Allahabad High Court Typing Course'],
  'delhi-police-hcm-course': ['Delhi Police HCM Course', 'delhi-police-hcm-course', 'Delhi Police HCM Typing Course'],
  'epfo-ssa-course': ['EPFO SSA Course', 'epfo-ssa-course', 'EPFO SSA Typing Course'],
  'kvs-nvs-course': ['KVS / NVS Course', 'kvs-nvs-course', 'KVS / NVS Typing Course'],
  'mp-cpct-course': ['MP CPCT Course', 'mp-cpct-course', 'MP CPCT Typing Course'],
  'banking-exam-course': ['Banking Exams Course', 'banking-exam-course', 'Banking Exams Typing Course', 'Banking Exam Course'],
  'capf-hcm-course': ['CAPF HCM Course', 'capf-hcm-course', 'CAPF HCM Typing Course'],
  'dsssb-jja-course': ['DSSSB JJA Course', 'dsssb-jja-course', 'DSSSB JJA Typing Course'],
  'dsssb-ldc-course': ['DSSSB LDC Course', 'dsssb-ldc-course', 'DSSSB LDC Typing Course'],
  'hprca-clerk-course': ['HPRCA Clerk Course', 'hprca-clerk-course', 'HPRCA JOA (IT) & Clerk Typing Course'],
  'hp-court-clerk-course': ['HP Court Clerk Course', 'hp-court-clerk-course', 'HP Court Clerk Typing Course'],
  'telangana-court-typist-course': ['Telangana Court Typist Course', 'telangana-court-typist-course', 'Telangana District Court Typing Course'],
  'ap-court-typist-course': ['AP Court Typist Course', 'ap-court-typist-course', 'AP District Court Typing Course'],
  'csir-jsa-course': ['CSIR JSA Course', 'csir-jsa-course', 'CSIR JSA Typing Course'],
  'emrs-jsa-course': ['EMRS JSA Course', 'emrs-jsa-course', 'EMRS JSA Typing Course'],
  'wbpsc-clerkship-course': ['WBPSC Clerkship Course', 'wbpsc-clerkship-course', 'WBPSC Clerkship Typing Course'],
  'rsmssb-ldc-course': ['RSMSSB LDC Course', 'rsmssb-ldc-course', 'RSMSSB LDC Typing Course'],
  'upsssc-ja-course': ['UPSSSC JA Course', 'upsssc-ja-course', 'UPSSSC Junior Assistant Typing Course'],
  'psssb-clerk-course': ['PSSSB Clerk Course', 'psssb-clerk-course', 'PSSSB Clerk Typing Course'],
  'district-court-course': ['District Court Course', 'district-court-course', 'District Court Typing Course'],
  'delhi-high-court-course': ['Delhi High Court Course', 'delhi-high-court-course', 'Delhi High Court Typing Course'],
  'patna-high-court-course': ['Patna High Court Course', 'patna-high-court-course', 'Patna High Court Typing Course'],
  'rajasthan-high-court-course': ['Rajasthan High Court Course', 'rajasthan-high-court-course', 'Rajasthan High Court Typing Course'],
  'punjab-haryana-high-court-course': ['Punjab & Haryana High Court Course', 'punjab-haryana-high-court-course', 'Punjab & Haryana High Court Typing Course'],
  'bombay-high-court-course': ['Bombay High Court Course', 'bombay-high-court-course', 'Bombay High Court Typing Course'],
  'mp-high-court-course': ['MP High Court Course', 'mp-high-court-course', 'MP High Court Assistant Grade-III Hindi Typing Course'],
  'uksssc-ja-course': ['UKSSSC JA Course', 'uksssc-ja-course', 'UKSSSC Junior Assistant Typing Course'],
  'mp-police-asi-course': ['MP Police ASI Course', 'mp-police-asi-course', 'MP Police ASI Typing Course'],
  'bssc-inter-level-course': ['BSSC Inter Level Course', 'bssc-inter-level-course', 'BSSC Inter Level Typing Course'],
  'agniveer-clerk-course': ['Agniveer Clerk Course', 'agniveer-clerk-course', 'Agniveer Clerk Typing Course'],
  'complete-typing-course': [
    'Complete Typing Course',
    'complete-typing-course',
    'complete-typing',
    'Complete Typing Course — Level 30',
    'level-30',
    'Level 30'
  ]
};

// Helper: expand a requested category string to all matching DB variants (Title Case, kebab-case, course names, etc.)
const getCategoryAliases = (testType) => {
  if (!testType) return [];
  const raw = testType.trim();
  const norm = raw.toLowerCase().replace(/\s+/g, '-');
  
  const aliasMap = CATEGORY_ALIAS_MAP;

  let matched = aliasMap[norm] || [];
  if (matched.length === 0) {
    for (const [key, aliases] of Object.entries(aliasMap)) {
      if (aliases.some(a => a.toLowerCase().replace(/\s+/g, '-') === norm || a.toLowerCase() === raw.toLowerCase())) {
        matched = aliases;
        break;
      }
    }
  }

  const set = new Set([raw, norm, ...matched]);
  
  // Title Case variant
  const title = norm.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  set.add(title);

  return Array.from(set);
};


/**
 * The Passage filter for one category, exactly as /api/passages/test/:testType
 * applies it, so the server-scored Level 30 attempt sees the passages the
 * typing engine offered.
 *
 * Escape the caller's value to a literal FIRST, then relax hyphen/space so
 * "ssc-cgl" and "ssc cgl" both match. Interpolating the raw value let a
 * request like ?testType=.* return every passage in the collection, and
 * ?testType=( crash the endpoint with an invalid-regex 500.
 */
const passageFilterForCategory = (testType) => {
  const regexPattern = new RegExp(
    `^${escapeRegex(testType).replace(/\\?-|\s/g, '[-\\s]')}$`,
    'i'
  );
  return {
    $or: [
      { testTypes: { $in: getCategoryAliases(testType) } },
      { testTypes: regexPattern }
    ]
  };
};

/**
 * The course a passage category belongs to, or null for a free test category.
 *
 * Course passages are the paid product; they were served to anyone who called
 * /api/passages/test/<Course category>. Unknown categories that mention a
 * course or a course level are treated as paid so a new alias cannot leak.
 */
const COURSE_KEY_TO_COURSE_ID = {
  'junior-court-assistant-course': 'supreme-court',
  'complete-typing-course': 'complete-typing-course'
};

const coursePassageCourseId = (testType) => {
  if (!testType || typeof testType !== 'string') return null;
  const raw = testType.trim();
  const lower = raw.toLowerCase();
  const norm = lower.replace(/\s+/g, '-');
  let key = CATEGORY_ALIAS_MAP[norm] ? norm : null;
  if (!key) {
    for (const [k, aliases] of Object.entries(CATEGORY_ALIAS_MAP)) {
      if (aliases.some((a) => a.toLowerCase().replace(/\s+/g, '-') === norm || a.toLowerCase() === lower)) {
        key = k;
        break;
      }
    }
  }
  if (key) {
    if (!key.endsWith('-course')) return null;
    return COURSE_KEY_TO_COURSE_ID[key] || key.replace(/-course$/, '');
  }
  return /course|level[\s-]*\d/i.test(raw) ? 'unknown-course' : null;
};

/** True when any of a passage's categories is a paid course category. */
const isCoursePassage = (passage, memo = new Map()) => (passage.testTypes || []).some((t) => {
  if (!memo.has(t)) memo.set(t, coursePassageCourseId(t) !== null);
  return memo.get(t);
});

// Get all passages (admin only: the list includes paid course passages)
const getAllPassages = async (req, res) => {
  try {
    const cacheKey = 'passages:all';
    const cachedPassages = cache.get(cacheKey);
    if (cachedPassages) {
      return res.status(200).json(cachedPassages);
    }

    // Sort on the indexed _id (same order as createdAt). Sorting ~9,000
    // passages on the unindexed createdAt ran past MongoDB's in-memory sort
    // limit and the admin list answered 500 (19 Oct 2026).
    const passages = (await Passage.find().sort({ _id: -1 }).lean()).map(decoratePassage);
    cache.set(cacheKey, passages, 1800); // 30 minutes cache
    res.status(200).json(passages);
  } catch (error) {
    console.error('Error fetching passages:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get passage by ID (protected)
const getPassageById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id || typeof id !== 'string') {
      return res.status(400).json({ message: 'Valid passage ID is required' });
    }
    const passage = await Passage.findById(id);
    if (!passage) {
      return res.status(404).json({ message: 'Passage not found' });
    }
    res.status(200).json(decoratePassage(passage));
  } catch (error) {
    console.error('Error fetching passage by ID:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create a new passage (protected)
const createPassage = async (req, res) => {
  try {
    const { title, content, testTypes } = req.body;
    if(Array.isArray(testTypes)&&testTypes.some(c=>normalPracticeByCategory[c]))return res.status(409).json({message:'Use the reviewed normal-practice revision for this bank.'});
    let sourceFields;
    try { sourceFields = passageSourceFields(req.body); } catch (error) { return res.status(400).json({ message: error.message }); }

    const titleValidation = validateTitle(title);
    if (!titleValidation.isValid) {
      return res.status(400).json({ message: titleValidation.message });
    }

    const contentValidation = validateContent(content);
    if (!contentValidation.isValid) {
      return res.status(400).json({ message: contentValidation.message });
    }

    const sanitizedTitle = sanitizeInput(titleValidation.value);
    const sanitizedContent = sanitizeInput(contentValidation.value);

    // Validate categories if provided
    let finalTestTypes = [];
    if (testTypes && Array.isArray(testTypes) && testTypes.length > 0) {
      const validCategories = getValidCategories();
      const sanitizedCategories = testTypes.map(cat => sanitizeInput(cat));

      for (const category of sanitizedCategories) {
        if (!validCategories.includes(category)) {
          return res.status(400).json({ message: 'Invalid category: ' + category });
        }
      }

      finalTestTypes = Array.from(new Set(sanitizedCategories));
    }

    const existingPassage = await Passage.findOne({
      title: { $regex: new RegExp(`^${escapeRegex(sanitizedTitle)}$`, 'i') }
    });

    if (existingPassage) {
      return res.status(409).json({ message: 'A passage with this title already exists' });
    }

    const passage = new Passage({ 
      title: sanitizedTitle, 
      content: sanitizedContent, 
      testTypes: finalTestTypes,
      ...sourceFields
    });
    await passage.save();
    cache.invalidatePattern(/^passages:/);
    res.status(201).json(passage);
  } catch (error) {
    console.error('Error creating passage:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update a passage (protected)
const updatePassage = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, testTypes } = req.body;
    if(Array.isArray(testTypes)&&testTypes.some(c=>normalPracticeByCategory[c]))return res.status(409).json({message:'Use the reviewed normal-practice revision for this bank.'});

    if (!id || typeof id !== 'string') {
      return res.status(400).json({ message: 'Valid passage ID is required' });
    }

    const titleValidation = validateTitle(title);
    if (!titleValidation.isValid) {
      return res.status(400).json({ message: titleValidation.message });
    }

    const contentValidation = validateContent(content);
    if (!contentValidation.isValid) {
      return res.status(400).json({ message: contentValidation.message });
    }

    const sanitizedTitle = sanitizeInput(titleValidation.value);
    const sanitizedContent = sanitizeInput(contentValidation.value);

    const passage = await Passage.findById(id);
    if (!passage) {
      return res.status(404).json({ message: 'Passage not found' });
    }
    if (isReservedPassage(passage)) return res.status(409).json({ message: 'Use the matching bank revision to change this protected passage safely.' });

    const existingPassage = await Passage.findOne({
      title: { $regex: new RegExp(`^${escapeRegex(sanitizedTitle)}$`, 'i') },
      _id: { $ne: id }
    });

    if (existingPassage) {
      return res.status(409).json({ message: 'A passage with this title already exists' });
    }

    // A manually edited excerpt is no longer the same verified source text.
    // Keep the old attribution only for title/assignment-only edits.
    if (passage.content !== sanitizedContent && passage.practiceSource !== 'original-fictional') {
      passage.practiceSource = undefined;
      passage.source = undefined;
    }
    passage.title = sanitizedTitle;
    passage.content = sanitizedContent;
    if (testTypes && Array.isArray(testTypes)) {
      passage.testTypes = testTypes;
    }

    await passage.save();
    cache.invalidatePattern(/^passages:/);
    res.status(200).json(passage);
  } catch (error) {
    console.error('Error updating passage:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete a passage (protected)
const deletePassage = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id || typeof id !== 'string') {
      return res.status(400).json({ message: 'Valid passage ID is required' });
    }
    const passage = await Passage.findById(id);
    if (!passage) {
      return res.status(404).json({ message: 'Passage not found' });
    }
    if (isReservedPassage(passage)) return res.status(409).json({ message: 'Retire this passage through its reviewed bank revision first.' });
    await passage.deleteOne();
    cache.invalidatePattern(/^passages:/);
    res.status(200).json({ message: 'Passage deleted successfully' });
  } catch (error) {
    console.error('Error deleting passage:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get passages by test type (public)
const getPassagesByTestType = async (req, res) => {
  try {
    const { testType } = req.params;
    if (!testType || typeof testType !== 'string') {
      return res.status(400).json({ message: 'Valid test type is required' });
    }
    const sanitizedTestType = sanitizeInput(testType);
    if(['create-test','Create Test','Custom / Create Test'].includes(sanitizedTestType))return res.status(410).json({message:'Custom typing uses the candidate’s own text, not an assignable passage bank.'});
    if(normalPracticeByCategory[sanitizedTestType]){
      const bank=await loadBank(normalPracticeByCategory[sanitizedTestType]);
      res.set('Cache-Control','public, max-age=60, must-revalidate');return res.status(200).json(bank.passages);
    }
    if (isGeneralCategory(sanitizedTestType)) {
      const bank = await loadGeneralPractice();
      res.set('Cache-Control', 'public, max-age=60, must-revalidate');
      return res.status(200).json(bank.passages);
    }

    // Course passages are the paid product. gateCoursePassages runs first and
    // records the course it let this request open; anything else is served as
    // a free category.
    const courseId = coursePassageCourseId(sanitizedTestType);
    if (courseId) {
      res.set('Cache-Control', 'private, no-store');
      if (req.coursePassageAccess !== courseId) {
        return res.status(403).json({ success: false, code: 'NOT_PURCHASED', message: 'These passages belong to a paid course.' });
      }
    }

    // Free and paid results never share a cache entry.
    const cacheKey = courseId
      ? `passages:test:course:${courseId}:${sanitizedTestType}`
      : `passages:test:free:${sanitizedTestType}`;
    const cachedPassages = cache.get(cacheKey);
    if (cachedPassages) {
      return res.status(200).json(cachedPassages);
    }

    let passages = await Passage.find(passageFilterForCategory(sanitizedTestType)).sort({ _id: -1 }).lean();

    // A free category never returns a course passage, however the request was
    // spelled: MongoDB's case-insensitive regex can match a course category
    // that the checks above read as free.
    passages = passages.filter(p => !isReservedPassage(p));
    if (!courseId) {
      const memo = new Map();
      passages = passages.filter((p) => !isCoursePassage(p, memo));
    }

    passages = passages.map(decoratePassage);
    cache.set(cacheKey, passages, 600); // 10 minutes cache
    res.status(200).json(passages);
  } catch (error) {
    console.error('Error fetching passages by test type:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// Assign passage to test type (protected)
const assignPassage = async (req, res) => {
  try {
    const { passageId, categories } = req.body;

    if (!passageId || typeof passageId !== 'string') {
      return res.status(400).json({ message: 'Valid passage ID is required' });
    }
    if (!categories || !Array.isArray(categories) || categories.length === 0) {
      return res.status(400).json({ message: 'Valid categories array is required' });
    }

    const validCategories = getValidCategories();
    const sanitizedCategories = categories.map(cat => sanitizeInput(cat));

    for (const category of sanitizedCategories) {
      if (!validCategories.includes(category)) {
        return res.status(400).json({ message: 'Invalid category. Must be one of: ' + validCategories.join(', ') });
      }
    }

    const passage = await Passage.findById(passageId);
    if (!passage) {
      return res.status(404).json({ message: 'Passage not found' });
    }
    if (isReservedPassage(passage)) return res.status(409).json({ message: 'Published practice-bank passages cannot be shared with another test or course.' });

    const newCategories = sanitizedCategories.filter(cat => !passage.testTypes.includes(cat));
    if (newCategories.length > 0) {
      passage.testTypes.push(...newCategories);
      await passage.save();
      cache.invalidatePattern(/^passages:/);
    }

    res.status(200).json({ message: 'Passage assigned successfully', passage, newlyAssigned: newCategories });
  } catch (error) {
    console.error('Error assigning passage:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// Unassign passage from test type (protected)
const unassignPassage = async (req, res) => {
  try {
    const { passageId, categories } = req.body;

    if (!passageId || typeof passageId !== 'string') {
      return res.status(400).json({ message: 'Valid passage ID is required' });
    }
    if (!categories || !Array.isArray(categories) || categories.length === 0) {
      return res.status(400).json({ message: 'Valid categories array is required' });
    }

    const validCategories = getValidCategories();
    const sanitizedCategories = categories.map(cat => sanitizeInput(cat));

    for (const category of sanitizedCategories) {
      if (!validCategories.includes(category)) {
        return res.status(400).json({ message: 'Invalid category. Must be one of: ' + validCategories.join(', ') });
      }
    }

    const passage = await Passage.findById(passageId);
    if (!passage) {
      return res.status(404).json({ message: 'Passage not found' });
    }

    if (isReservedPassage(passage)) return res.status(409).json({ message: 'Retire protected bank passages through their reviewed revision.' });

    const originalLength = passage.testTypes.length;
    passage.testTypes = passage.testTypes.filter(cat => !sanitizedCategories.includes(cat));

    if (passage.testTypes.length < originalLength) {
      await passage.save();
      cache.invalidatePattern(/^passages:/);
    }

    res.status(200).json({
      message: 'Passage unassigned successfully',
      passage,
      removedCategories: sanitizedCategories.filter(cat => passage.testTypes.indexOf(cat) === -1)
    });
  } catch (error) {
    console.error('Error unassigning passage:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// Bulk import passages
const bulkImportPassages = async (req, res) => {
  try {
    const { passages, categories: defaultCategories } = req.body;
    
    if (!passages || !Array.isArray(passages)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid data format. Expected an array of passages.'
      });
    }

    if (passages.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No passages provided for import.'
      });
    }

    if (passages.length > 1000) {
      return res.status(400).json({
        success: false,
        message: 'Cannot import more than 1000 passages at once.'
      });
    }

    const protectedCategories = new Set(['General Daily Practice', CERTIFICATE_BANK_CATEGORY, ...normalPracticeProfiles.map(p=>p.category)]);
    const requested = [...(Array.isArray(defaultCategories) ? defaultCategories : []), ...passages.flatMap(p=>[
      ...(Array.isArray(p?.testTypes)?p.testTypes:[]), ...(Array.isArray(p?.categories)?p.categories:[]), p?.testType,
    ])];
    if (requested.some(c=>typeof c==='string' && protectedCategories.has(sanitizeInput(c)))) return res.status(409).json({success:false,message:'Use the matching reviewed bank revision; regular import cannot assign protected bank categories.'});

    const results = {
      success: 0,
      failed: 0,
      errors: []
    };

    const createdPassages = [];
    const validCategories = getValidCategories();

    for (let i = 0; i < passages.length; i++) {
      const passageData = passages[i];
      
      try {
        // Validate required fields
        if (!passageData.title || !passageData.content) {
          results.failed++;
          results.errors.push(`Row ${i + 1}: Missing title or content`);
          continue;
        }

        // Sanitize and validate data
        const title = passageData.title.trim();
        const content = passageData.content.trim();
        
        if (title.length < 3 || title.length > 200) {
          results.failed++;
          results.errors.push(`Row ${i + 1}: Title must be between 3 and 200 characters`);
          continue;
        }

        if (content.length < 10 || content.length > 10000) {
          results.failed++;
          results.errors.push(`Row ${i + 1}: Content must be between 10 and 10000 characters`);
          continue;
        }

        // Check for duplicate title
        const existingPassage = await Passage.findOne({ 
          title: { $regex: new RegExp(`^${escapeRegex(title)}$`, 'i') }
        });

        if (existingPassage) {
          results.failed++;
          results.errors.push(`Row ${i + 1}: Passage with title "${title}" already exists`);
          continue;
        }

        // If admin selected categories in the import modal, prioritize them!
        let passageCategories = [];
        if (defaultCategories && Array.isArray(defaultCategories) && defaultCategories.length > 0) {
          passageCategories = [...defaultCategories];
        } else {
          // Otherwise, read categories from the file payload
          if (passageData.testTypes && Array.isArray(passageData.testTypes)) {
            passageCategories.push(...passageData.testTypes);
          } else if (passageData.categories && Array.isArray(passageData.categories)) {
            passageCategories.push(...passageData.categories);
          } else if (passageData.testType) {
            passageCategories.push(passageData.testType);
          }
        }

        // Sanitize and validate categories
        let finalTestTypes = [];
        if (passageCategories.length > 0) {
          const sanitizedCategories = passageCategories
            .map(cat => typeof cat === 'string' ? sanitizeInput(cat) : '')
            .filter(cat => cat !== '');

          const validSanitized = sanitizedCategories.filter(cat => validCategories.includes(cat));

          finalTestTypes = Array.from(new Set(validSanitized));
        }

        // Create new passage
        const newPassage = new Passage({
          title,
          content,
          testTypes: finalTestTypes,
          ...passageSourceFields(passageData)
        });

        const savedPassage = await newPassage.save();
        createdPassages.push(savedPassage);
        results.success++;

      } catch (error) {
        results.failed++;
        results.errors.push(`Row ${i + 1}: ${error.message}`);
      }
    }

    if (results.success > 0) {
      cache.invalidatePattern(/^passages:/);
    }

    // Return results
    res.status(200).json({
      success: true,
      message: `Import completed. ${results.success} passages imported successfully, ${results.failed} failed.`,
      data: {
        ...results,
        importedPassages: createdPassages.map(p => ({
          id: p._id,
          title: p.title
        }))
      }
    });

  } catch (error) {
    console.error('Bulk import error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during bulk import.',
      error: publicError(error)
    });
  }
};

// Bulk delete passages (protected)
const bulkDeletePassages = async (req, res) => {
  try {
    const { passageIds } = req.body;
    if (!passageIds || !Array.isArray(passageIds) || passageIds.length === 0) {
      return res.status(400).json({ message: 'Valid passageIds array is required' });
    }

    // Coerce to real ObjectIds and cap the batch. Passing the raw array through
    // let a non-id element (an object, say) reach the query untyped, and an
    // unbounded list made it a single-request wipe of the collection.
    const ids = passageIds
      .filter((id) => typeof id === 'string' && mongoose.Types.ObjectId.isValid(id))
      .slice(0, 200);

    if (ids.length === 0) {
      return res.status(400).json({ message: 'No valid passage IDs supplied' });
    }

    const reserved = await Passage.find({ _id: { $in: ids }, testTypes: {$in:['General Daily Practice',CERTIFICATE_BANK_CATEGORY,...normalPracticeProfiles.map(p=>p.category)]} }).select('_id').lean();
    if (reserved.length) return res.status(409).json({ message: 'The selection includes protected practice-bank passages. Retire them through their matching revision first.' });
    const result = await Passage.deleteMany({ _id: { $in: ids } });
    cache.invalidatePattern(/^passages:/);
    res.status(200).json({
      message: `${result.deletedCount} passage(s) deleted successfully`,
      deletedCount: result.deletedCount
    });
  } catch (error) {
    console.error('Error bulk deleting passages:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// Rename many passages at once without touching their content. PUT /:id
// re-sanitizes the content (collapsing its line breaks) and costs one request
// per passage against the API limit, so a site-wide title change goes here.
// Take categories off many passages at once (the passages stay in the
// database and in their other categories). /unassign is one request per
// passage against the 600/15 min API limit.
const bulkUnassignPassages = async (req, res) => {
  try {
    const { passageIds, categories } = req.body;
    if (!Array.isArray(passageIds) || passageIds.length === 0 || passageIds.length > 1000) {
      return res.status(400).json({ message: 'passageIds must be an array of 1 to 1000 ids' });
    }
    if (!Array.isArray(categories) || categories.length === 0 || categories.length > 20) {
      return res.status(400).json({ message: 'categories must be an array of 1 to 20 names' });
    }
    const ids = passageIds.filter(id => typeof id === 'string' && mongoose.Types.ObjectId.isValid(id));
    if (ids.length !== passageIds.length) {
      return res.status(400).json({ message: 'Every passage id must be valid' });
    }
    const validCategories = getValidCategories();
    const cats = categories.map(cat => sanitizeInput(cat));
    const invalid = cats.filter(cat => !validCategories.includes(cat));
    if (invalid.length) {
      return res.status(400).json({ message: 'Invalid categories', invalid });
    }
    const selected = await Passage.find({ _id: { $in: ids } }).select('testTypes').lean();
    if (selected.some(isReservedPassage)) return res.status(409).json({ message: 'The selection includes protected bank passages; use their reviewed revision.' });
    const result = await Passage.updateMany({ _id: { $in: ids } }, { $pull: { testTypes: { $in: cats } } });
    cache.invalidatePattern(/^passages:/);
    res.status(200).json({ message: `${result.modifiedCount} passage(s) updated`, updated: result.modifiedCount });
  } catch (error) {
    console.error('Error bulk unassigning passages:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

const bulkRenamePassages = async (req, res) => {
  try {
    const { renames } = req.body;
    if (!Array.isArray(renames) || renames.length === 0 || renames.length > 1000) {
      return res.status(400).json({ message: 'renames must be an array of 1 to 1000 { id, title } items' });
    }

    const items = [];
    const seenIds = new Set();
    const seenTitles = new Set();
    for (const [index, item] of renames.entries()) {
      const id = item && item.id;
      if (typeof id !== 'string' || !mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: `Item ${index}: valid id is required` });
      }
      const titleValidation = validateTitle(item.title);
      if (!titleValidation.isValid) {
        return res.status(400).json({ message: `Item ${index}: ${titleValidation.message}` });
      }
      const title = sanitizeInput(titleValidation.value);
      const key = title.toLowerCase();
      if (seenIds.has(id)) return res.status(400).json({ message: `Item ${index}: duplicate id` });
      if (seenTitles.has(key)) return res.status(400).json({ message: `Item ${index}: duplicate title "${title}"` });
      seenIds.add(id);
      seenTitles.add(key);
      items.push({ id, title });
    }

    const ids = items.map(item => item.id);
    const found = await Passage.find({ _id: { $in: ids } }).select('_id title testTypes').lean();
    if (found.some(isReservedPassage)) return res.status(409).json({ message: 'Rename protected bank passages through their matching reviewed revision.' });
    if (found.length !== items.length) {
      const known = new Set(found.map(p => String(p._id)));
      return res.status(404).json({ message: 'Passages not found', missing: ids.filter(id => !known.has(id)) });
    }

    // Titles are unique (case-insensitive in the admin checks): no new title
    // may belong to a passage outside this batch.
    const others = await Passage.find({ _id: { $nin: ids } }).select('title').lean();
    const taken = new Set(others.map(p => String(p.title).toLowerCase()));
    const clashes = items.filter(item => taken.has(item.title.toLowerCase())).map(item => item.title);
    if (clashes.length) {
      return res.status(409).json({ message: 'Some titles already belong to other passages', clashes });
    }

    // A new title may still be another batch item's current title (a swap or
    // a hand-over), which the unique index refuses mid-write. Park the items
    // that currently hold a wanted title first, so the title is free.
    const wanted = new Set(items.map(item => item.title.toLowerCase()));
    const parked = found
      .filter(p => wanted.has(String(p.title).toLowerCase()))
      .map(p => ({ id: String(p._id) }));
    if (parked.length) {
      await Passage.bulkWrite(parked.map(item => ({
        updateOne: { filter: { _id: item.id }, update: { $set: { title: `__renaming__ ${item.id}` } } }
      })), { ordered: false });
    }
    const result = await Passage.bulkWrite(items.map(item => ({
      updateOne: { filter: { _id: item.id }, update: { $set: { title: item.title } } }
    })), { ordered: false });

    cache.invalidatePattern(/^passages:/);
    res.status(200).json({ message: `${result.modifiedCount} passage(s) renamed`, renamed: result.modifiedCount });
  } catch (error) {
    console.error('Error bulk renaming passages:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  isCoursePassage,
  coursePassageCourseId,
  passageFilterForCategory,
  sanitizeInput,
  getAllPassages,
  getPassageById,
  createPassage,
  updatePassage,
  deletePassage,
  getPassagesByTestType,
  assignPassage,
  unassignPassage,
  bulkImportPassages,
  bulkDeletePassages,
  bulkRenamePassages,
  bulkUnassignPassages
};
