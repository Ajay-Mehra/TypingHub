const mongoose = require('mongoose');
const Passage = require('../models/Passage');
const config = require('../config');

const aliasMap = {
  'ssc-cgl': ['SSC CGL', 'ssc-cgl', 'SSC CGL Course'],
  'ssc cgl': ['SSC CGL', 'ssc-cgl', 'SSC CGL Course'],
  'ssc-chsl': ['SSC CHSL', 'ssc-chsl', 'SSC CHSL Course'],
  'ssc chsl': ['SSC CHSL', 'ssc-chsl', 'SSC CHSL Course'],
  'rrb-ntpc': ['RRB NTPC', 'rrb-ntpc', 'RRB NTPC Course'],
  'rrb ntpc': ['RRB NTPC', 'rrb-ntpc', 'RRB NTPC Course'],
  'junior-assistant': ['Junior Assistant', 'junior-assistant', 'Junior Assistant Course', 'UPSSSC Junior Assistant', 'upsssc-ja'],
  'junior assistant': ['Junior Assistant', 'junior-assistant', 'Junior Assistant Course', 'UPSSSC Junior Assistant', 'upsssc-ja'],
  'superintendent': ['Superintendent', 'superintendent', 'Superintendent Course'],
  'junior-court-assistant': ['Junior Court Assistant', 'junior-court-assistant', 'Junior Court Assistant Course', 'Supreme Court JCA', 'supreme-court-jca'],
  'junior court assistant': ['Junior Court Assistant', 'junior-court-assistant', 'Junior Court Assistant Course', 'Supreme Court JCA', 'supreme-court-jca'],
  'supreme-court-jca': ['Supreme Court JCA', 'supreme-court-jca', 'Junior Court Assistant', 'junior-court-assistant'],
  'supreme court jca': ['Supreme Court JCA', 'supreme-court-jca', 'Junior Court Assistant', 'junior-court-assistant'],
  'up-police': ['UP Police', 'up-police', 'UP Police Course'],
  'up police': ['UP Police', 'up-police', 'UP Police Course'],
  'bihar-police': ['Bihar Police', 'bihar-police', 'Bihar Police Course'],
  'bihar police': ['Bihar Police', 'bihar-police', 'Bihar Police Course'],
  'aiims-crc': ['AIIMS CRC', 'aiims-crc', 'AIIMS CRC Course'],
  'aiims crc': ['AIIMS CRC', 'aiims-crc', 'AIIMS CRC Course'],
  'allahabad-high-court': ['Allahabad High Court', 'allahabad-high-court', 'Allahabad High Court Course'],
  'allahabad high court': ['Allahabad High Court', 'allahabad-high-court', 'Allahabad High Court Course'],
  'kvs-nvs': ['KVS / NVS', 'kvs-nvs', 'KVS', 'KVS JSA'],
  'kvs / nvs': ['KVS / NVS', 'kvs-nvs', 'KVS', 'KVS JSA'],
  'delhi-police-hcm': ['Delhi Police HCM', 'delhi-police-hcm', 'Delhi Police'],
  'delhi police hcm': ['Delhi Police HCM', 'delhi-police-hcm', 'Delhi Police'],
  'epfo-ssa': ['EPFO SSA', 'epfo-ssa', 'EPFO'],
  'epfo ssa': ['EPFO SSA', 'epfo-ssa', 'EPFO'],
  'rsmssb-ldc': ['RSMSSB LDC', 'rsmssb-ldc'],
  'rsmssb ldc': ['RSMSSB LDC', 'rsmssb-ldc'],
  'upsssc-ja': ['UPSSSC Junior Assistant', 'upsssc-ja', 'Junior Assistant', 'junior-assistant'],
  'upsssc junior assistant': ['UPSSSC Junior Assistant', 'upsssc-ja', 'Junior Assistant', 'junior-assistant'],
  'mp-cpct': ['MP CPCT', 'mp-cpct'],
  'mp cpct': ['MP CPCT', 'mp-cpct'],
  'psssb-clerk': ['PSSSB Clerk', 'psssb-clerk'],
  'psssb clerk': ['PSSSB Clerk', 'psssb-clerk'],
  'district-court': ['District Court', 'district-court'],
  'district court': ['District Court', 'district-court'],
  'delhi-high-court': ['Delhi High Court', 'delhi-high-court'],
  'delhi high court': ['Delhi High Court', 'delhi-high-court'],
  'patna-high-court': ['Patna High Court', 'patna-high-court'],
  'patna high court': ['Patna High Court', 'patna-high-court'],
  'rajasthan-high-court': ['Rajasthan High Court', 'rajasthan-high-court'],
  'rajasthan high court': ['Rajasthan High Court', 'rajasthan-high-court'],
  'punjab-haryana-high-court': ['Punjab & Haryana High Court', 'punjab-haryana-high-court', 'Punjab & Haryana HC'],
  'punjab & haryana high court': ['Punjab & Haryana High Court', 'punjab-haryana-high-court', 'Punjab & Haryana HC'],
  'mp-high-court': ['MP High Court', 'mp-high-court'],
  'mp high court': ['MP High Court', 'mp-high-court'],
  'bombay-high-court': ['Bombay High Court', 'bombay-high-court'],
  'bombay high court': ['Bombay High Court', 'bombay-high-court'],
  'capf-hcm': ['CAPF HCM', 'capf-hcm'],
  'capf hcm': ['CAPF HCM', 'capf-hcm'],
  'dsssb-jja': ['DSSSB JJA', 'dsssb-jja'],
  'dsssb jja': ['DSSSB JJA', 'dsssb-jja'],
  'dsssb-ldc': ['DSSSB LDC', 'dsssb-ldc'],
  'dsssb ldc': ['DSSSB LDC', 'dsssb-ldc'],
  'hprca-clerk': ['HPRCA Clerk', 'hprca-clerk'],
  'hprca clerk': ['HPRCA Clerk', 'hprca-clerk'],
  'hp-court-clerk': ['HP Court Clerk', 'hp-court-clerk'],
  'hp court clerk': ['HP Court Clerk', 'hp-court-clerk'],
  'telangana-court-typist': ['Telangana Court Typist', 'telangana-court-typist'],
  'telangana court typist': ['Telangana Court Typist', 'telangana-court-typist'],
  'ap-court-typist': ['AP Court Typist', 'ap-court-typist'],
  'ap court typist': ['AP Court Typist', 'ap-court-typist'],
  'csir-jsa': ['CSIR JSA', 'csir-jsa'],
  'csir jsa': ['CSIR JSA', 'csir-jsa'],
  'emrs-jsa': ['EMRS JSA', 'emrs-jsa'],
  'emrs jsa': ['EMRS JSA', 'emrs-jsa'],
  'wbpsc-clerkship': ['WBPSC Clerkship', 'wbpsc-clerkship'],
  'wbpsc clerkship': ['WBPSC Clerkship', 'wbpsc-clerkship'],
  'capf-hcm-course': ['CAPF HCM Course', 'capf-hcm-course'],
  'capf hcm course': ['CAPF HCM Course', 'capf-hcm-course'],
  'dsssb-jja-course': ['DSSSB JJA Course', 'dsssb-jja-course'],
  'dsssb jja course': ['DSSSB JJA Course', 'dsssb-jja-course'],
  'dsssb-ldc-course': ['DSSSB LDC Course', 'dsssb-ldc-course'],
  'dsssb ldc course': ['DSSSB LDC Course', 'dsssb-ldc-course'],
  'hprca-clerk-course': ['HPRCA Clerk Course', 'hprca-clerk-course'],
  'hprca clerk course': ['HPRCA Clerk Course', 'hprca-clerk-course'],
  'hp-court-clerk-course': ['HP Court Clerk Course', 'hp-court-clerk-course'],
  'hp court clerk course': ['HP Court Clerk Course', 'hp-court-clerk-course'],
  'telangana-court-typist-course': ['Telangana Court Typist Course', 'telangana-court-typist-course'],
  'telangana court typist course': ['Telangana Court Typist Course', 'telangana-court-typist-course'],
  'ap-court-typist-course': ['AP Court Typist Course', 'ap-court-typist-course'],
  'ap court typist course': ['AP Court Typist Course', 'ap-court-typist-course'],
  'csir-jsa-course': ['CSIR JSA Course', 'csir-jsa-course'],
  'csir jsa course': ['CSIR JSA Course', 'csir-jsa-course'],
  'emrs-jsa-course': ['EMRS JSA Course', 'emrs-jsa-course'],
  'emrs jsa course': ['EMRS JSA Course', 'emrs-jsa-course'],
  'wbpsc-clerkship-course': ['WBPSC Clerkship Course', 'wbpsc-clerkship-course'],
  'wbpsc clerkship course': ['WBPSC Clerkship Course', 'wbpsc-clerkship-course'],
  'rsmssb-ldc-course': ['RSMSSB LDC Course', 'rsmssb-ldc-course'],
  'rsmssb ldc course': ['RSMSSB LDC Course', 'rsmssb-ldc-course'],
  'upsssc-ja-course': ['UPSSSC JA Course', 'upsssc-ja-course'],
  'upsssc ja course': ['UPSSSC JA Course', 'upsssc-ja-course'],
  'psssb-clerk-course': ['PSSSB Clerk Course', 'psssb-clerk-course'],
  'psssb clerk course': ['PSSSB Clerk Course', 'psssb-clerk-course'],
  'district-court-course': ['District Court Course', 'district-court-course'],
  'district court course': ['District Court Course', 'district-court-course'],
  'delhi-high-court-course': ['Delhi High Court Course', 'delhi-high-court-course'],
  'delhi high court course': ['Delhi High Court Course', 'delhi-high-court-course'],
  'patna-high-court-course': ['Patna High Court Course', 'patna-high-court-course'],
  'patna high court course': ['Patna High Court Course', 'patna-high-court-course'],
  'rajasthan-high-court-course': ['Rajasthan High Court Course', 'rajasthan-high-court-course'],
  'rajasthan high court course': ['Rajasthan High Court Course', 'rajasthan-high-court-course'],
  'punjab-haryana-high-court-course': ['Punjab & Haryana High Court Course', 'punjab-haryana-high-court-course'],
  'punjab & haryana high court course': ['Punjab & Haryana High Court Course', 'punjab-haryana-high-court-course'],
  'bombay-high-court-course': ['Bombay High Court Course', 'bombay-high-court-course'],
  'bombay high court course': ['Bombay High Court Course', 'bombay-high-court-course'],
  'uksssc-ja': ['UKSSSC Junior Assistant', 'uksssc-ja'],
  'uksssc junior assistant': ['UKSSSC Junior Assistant', 'uksssc-ja'],
  'mp-police-asi': ['MP Police ASI', 'mp-police-asi'],
  'mp police asi': ['MP Police ASI', 'mp-police-asi'],
  'bssc-inter-level': ['BSSC Inter Level', 'bssc-inter-level'],
  'bssc inter level': ['BSSC Inter Level', 'bssc-inter-level'],
  'agniveer-clerk': ['Agniveer Clerk', 'agniveer-clerk'],
  'agniveer clerk': ['Agniveer Clerk', 'agniveer-clerk'],
  'mp-high-court-course': ['MP High Court Course', 'mp-high-court-course'],
  'mp high court course': ['MP High Court Course', 'mp-high-court-course'],
  'uksssc-ja-course': ['UKSSSC JA Course', 'uksssc-ja-course'],
  'uksssc ja course': ['UKSSSC JA Course', 'uksssc-ja-course'],
  'mp-police-asi-course': ['MP Police ASI Course', 'mp-police-asi-course'],
  'mp police asi course': ['MP Police ASI Course', 'mp-police-asi-course'],
  'bssc-inter-level-course': ['BSSC Inter Level Course', 'bssc-inter-level-course'],
  'bssc inter level course': ['BSSC Inter Level Course', 'bssc-inter-level-course'],
  'agniveer-clerk-course': ['Agniveer Clerk Course', 'agniveer-clerk-course'],
  'agniveer clerk course': ['Agniveer Clerk Course', 'agniveer-clerk-course'],
  'typing-test': ['Typing Test', 'typing-test', 'general'],
  'typing test': ['Typing Test', 'typing-test', 'general']
};

const getCategoryAliases = (cat) => {
  if (!cat) return [];
  const norm = cat.trim().toLowerCase().replace(/\s+/g, '-');
  const matched = aliasMap[norm] || aliasMap[cat.trim().toLowerCase()] || [];
  const title = norm.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  return Array.from(new Set([cat, norm, title, ...matched]));
};

const syncPassages = async () => {
  try {
    await mongoose.connect(config.DB_URL, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected to MongoDB Atlas');

    const passages = await Passage.find();
    console.log(`Found ${passages.length} passages to update...`);

    let updatedCount = 0;
    for (const p of passages) {
      const currentTypes = p.testTypes || [];
      const expandedSet = new Set(currentTypes);

      for (const cat of currentTypes) {
        const aliases = getCategoryAliases(cat);
        aliases.forEach(a => expandedSet.add(a));
      }

      // If no categories assigned, assign general/Typing Test/SSC CGL so passage shows everywhere
      if (expandedSet.size === 0) {
        ['Typing Test', 'typing-test', 'SSC CGL', 'ssc-cgl', 'SSC CHSL', 'ssc-chsl', 'RRB NTPC', 'rrb-ntpc'].forEach(a => expandedSet.add(a));
      }

      const newArray = Array.from(expandedSet);
      if (newArray.length !== currentTypes.length) {
        p.testTypes = newArray;
        await p.save();
        updatedCount++;
        console.log(`Updated passage "${p.title}":`, newArray);
      }
    }

    console.log(`Successfully synced ${updatedCount} passages!`);
    process.exit(0);
  } catch (err) {
    console.error('Error syncing passages:', err);
    process.exit(1);
  }
};

syncPassages();
