const mongoose = require('mongoose');
const Passage = require('../models/Passage');
const cache = require('../utils/cache');
const { publicError } = require('../utils/safeError');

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
  // Test categories (Title Case & Kebab Case for all 25 exams)
  'SSC CGL', 'ssc-cgl',
  'SSC CHSL', 'ssc-chsl',
  'RRB NTPC', 'rrb-ntpc',
  'Junior Assistant', 'junior-assistant',
  'Junior Court Assistant', 'junior-court-assistant',
  'Superintendent', 'superintendent',
  'Certificate Test', 'certificate-test',
  'Create Test', 'create-test',
  'Typing Test', 'typing-test',
  'UP Police', 'up-police',
  'Bihar Police', 'bihar-police',
  'AIIMS CRC', 'aiims-crc',
  'Allahabad High Court', 'allahabad-high-court',
  'KVS / NVS', 'kvs-nvs', 'KVS',
  'Delhi Police HCM', 'delhi-police-hcm',
  'EPFO SSA', 'epfo-ssa',
  'RSMSSB LDC', 'rsmssb-ldc',
  'UPSSSC Junior Assistant', 'upsssc-ja',
  'MP CPCT', 'mp-cpct',
  'PSSSB Clerk', 'psssb-clerk',
  'District Court', 'district-court',
  'Supreme Court JCA', 'supreme-court-jca',
  'Delhi High Court', 'delhi-high-court',
  'Patna High Court', 'patna-high-court',
  'Rajasthan High Court', 'rajasthan-high-court',
  'Punjab & Haryana High Court', 'punjab-haryana-high-court',
  'MP High Court', 'mp-high-court',
  'Bombay High Court', 'bombay-high-court',
  // Course categories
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
  'Delhi Police HCM Course', 'delhi-police-hcm-course', 'Delhi Police HCM Typing Course',
  'EPFO SSA Course', 'epfo-ssa-course', 'EPFO SSA Typing Course',
  'KVS / NVS Course', 'kvs-nvs-course', 'KVS / NVS Typing Course',
  'MP CPCT Course', 'mp-cpct-course', 'MP CPCT Typing Course',
  'Banking Exams Course', 'banking-exam-course', 'Banking Exams Typing Course', 'Banking Exam Course'
];

const courseMapping = {
  'SSC CGL Course': 'ssc-cgl',
  'SSC CGL Typing Course': 'ssc-cgl',
  'SSC CHSL Course': 'ssc-chsl',
  'SSC CHSL Typing Course': 'ssc-chsl',
  'RRB NTPC Course': 'rrb-ntpc',
  'RRB NTPC Typing Course': 'rrb-ntpc',
  'Junior Assistant Course': 'junior-assistant',
  'Junior Assistant Typing Course': 'junior-assistant',
  'Superintendent Course': 'superintendent',
  'Superintendent Typing Course': 'superintendent',
  'Junior Court Assistant Course': 'junior-court-assistant',
  'Supreme Court JCA Typing Course': 'junior-court-assistant',
  'Supreme Court JCA Course': 'junior-court-assistant',
  'UP Police Course': 'up-police',
  'UP Police Typing Course': 'up-police',
  'Bihar Police Course': 'bihar-police',
  'Bihar Police Typing Course': 'bihar-police',
  'AIIMS CRC Course': 'aiims-crc',
  'AIIMS CRC Typing Course': 'aiims-crc',
  'Allahabad High Court Course': 'allahabad-high-court',
  'Allahabad High Court Typing Course': 'allahabad-high-court',
  'Complete Typing Course': 'complete-typing',
  'Delhi Police HCM Course': 'delhi-police-hcm-course',
  'Delhi Police HCM Typing Course': 'delhi-police-hcm-course',
  'EPFO SSA Course': 'epfo-ssa-course',
  'EPFO SSA Typing Course': 'epfo-ssa-course',
  'KVS / NVS Course': 'kvs-nvs-course',
  'KVS / NVS Typing Course': 'kvs-nvs-course',
  'MP CPCT Course': 'mp-cpct-course',
  'MP CPCT Typing Course': 'mp-cpct-course',
  'Banking Exams Course': 'banking-exam',
  'Banking Exams Typing Course': 'banking-exam',
  'Banking Exam Course': 'banking-exam',
  'banking-exam-course': 'banking-exam'
};

// Helper: expand a requested category string to all matching DB variants (Title Case, kebab-case, course names, etc.)
const getCategoryAliases = (testType) => {
  if (!testType) return [];
  const raw = testType.trim();
  const norm = raw.toLowerCase().replace(/\s+/g, '-');
  
  const aliasMap = {
    // Tests
    'ssc-cgl': ['SSC CGL', 'ssc-cgl', 'SSC CGL Tier-II'],
    'ssc-chsl': ['SSC CHSL', 'ssc-chsl', 'SSC CHSL Tier-II'],
    'rrb-ntpc': ['RRB NTPC', 'rrb-ntpc'],
    'junior-assistant': ['Junior Assistant', 'junior-assistant'],
    'superintendent': ['Superintendent', 'superintendent'],
    'junior-court-assistant': ['Junior Court Assistant', 'junior-court-assistant', 'Supreme Court JCA', 'supreme-court-jca'],
    'supreme-court-jca': ['Supreme Court JCA', 'supreme-court-jca', 'Junior Court Assistant', 'junior-court-assistant'],
    'up-police': ['UP Police', 'up-police', 'UP Police ASI / Clerk'],
    'bihar-police': ['Bihar Police', 'bihar-police', 'Bihar Police Typist'],
    'aiims-crc': ['AIIMS CRC', 'aiims-crc', 'AIIMS CRC Typist'],
    'allahabad-high-court': ['Allahabad High Court', 'allahabad-high-court', 'Allahabad High Court (AHC)'],
    'kvs-nvs': ['KVS / NVS', 'kvs-nvs', 'KVS', 'KVS JSA', 'KVS / NVS (LDC / JSA)'],
    'delhi-police-hcm': ['Delhi Police HCM', 'delhi-police-hcm', 'Delhi Police'],
    'epfo-ssa': ['EPFO SSA', 'epfo-ssa', 'EPFO'],
    'rsmssb-ldc': ['RSMSSB LDC', 'rsmssb-ldc'],
    'upsssc-ja': ['UPSSSC Junior Assistant', 'upsssc-ja'],
    'mp-cpct': ['MP CPCT', 'mp-cpct'],
    'psssb-clerk': ['PSSSB Clerk', 'psssb-clerk'],
    'district-court': ['District Court', 'district-court'],
    'delhi-high-court': ['Delhi High Court', 'delhi-high-court'],
    'patna-high-court': ['Patna High Court', 'patna-high-court'],
    'rajasthan-high-court': ['Rajasthan High Court', 'rajasthan-high-court'],
    'punjab-haryana-high-court': ['Punjab & Haryana High Court', 'punjab-haryana-high-court', 'Punjab & Haryana HC'],
    'mp-high-court': ['MP High Court', 'mp-high-court'],
    'bombay-high-court': ['Bombay High Court', 'bombay-high-court'],
    'banking-exam': ['Banking Exam', 'banking-exam', 'Banking Exams', 'Banking Exams (IBPS / SBI / RBI)', 'Banking Exams Typing Course'],
    'typing-test': ['Typing Test', 'typing-test', 'general', 'General'],
    'certificate-test': ['Certificate Test', 'certificate-test'],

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
    'complete-typing-course': ['Complete Typing Course', 'complete-typing-course', 'complete-typing']
  };

  let matched = aliasMap[norm] || [];
  if (matched.length === 0) {
    for (const [key, aliases] of Object.entries(aliasMap)) {
      if (aliases.some(a => a.toLowerCase().replace(/\s+/g, '-') === norm || a.toLowerCase() === raw.toLowerCase())) {
        matched = aliases;
        break;
      }
    }
  }

  // If searching a course, also merge the corresponding base test aliases
  const baseKey = norm.replace(/-course$/, '').replace(/-typing-course$/, '');
  if (baseKey !== norm && aliasMap[baseKey]) {
    matched = Array.from(new Set([...matched, ...aliasMap[baseKey]]));
  }

  const set = new Set([raw, norm, ...matched]);
  
  // Title Case variant
  const title = norm.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  set.add(title);

  return Array.from(set);
};


// Get all passages (public)
const getAllPassages = async (req, res) => {
  try {
    const cacheKey = 'passages:all';
    const cachedPassages = cache.get(cacheKey);
    if (cachedPassages) {
      return res.status(200).json(cachedPassages);
    }

    const passages = await Passage.find().sort({ createdAt: -1 }).lean();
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
    res.status(200).json(passage);
  } catch (error) {
    console.error('Error fetching passage by ID:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create a new passage (protected)
const createPassage = async (req, res) => {
  try {
    const { title, content, testTypes } = req.body;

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
      testTypes: finalTestTypes 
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

    const existingPassage = await Passage.findOne({
      title: { $regex: new RegExp(`^${sanitizedTitle}$`, 'i') },
      _id: { $ne: id }
    });

    if (existingPassage) {
      return res.status(409).json({ message: 'A passage with this title already exists' });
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
    
    const cacheKey = `passages:test:${sanitizedTestType}`;
    const cachedPassages = cache.get(cacheKey);
    if (cachedPassages) {
      return res.status(200).json(cachedPassages);
    }

    const aliases = getCategoryAliases(sanitizedTestType);
    
    // Build flexible query matching aliases or case-insensitive pattern
    // Escape the caller's value to a literal FIRST, then relax hyphen/space so
    // "ssc-cgl" and "ssc cgl" both match. Interpolating the raw value let a
    // request like ?testType=.* return every passage in the collection, and
    // ?testType=( crash the endpoint with an invalid-regex 500.
    const regexPattern = new RegExp(
      `^${escapeRegex(sanitizedTestType).replace(/\\?-|\s/g, '[-\\s]')}$`,
      'i'
    );
    
    const passages = await Passage.find({
      $or: [
        { testTypes: { $in: aliases } },
        { testTypes: regexPattern }
      ]
    }).sort({ createdAt: -1 }).lean();
    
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

    if (passages.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Cannot import more than 100 passages at once.'
      });
    }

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
          title: { $regex: new RegExp(`^${title}$`, 'i') }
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
          testTypes: finalTestTypes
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

module.exports = {
  getAllPassages,
  getPassageById,
  createPassage,
  updatePassage,
  deletePassage,
  getPassagesByTestType,
  assignPassage,
  unassignPassage,
  bulkImportPassages,
  bulkDeletePassages
};