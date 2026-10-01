/**
 * Distinct exam-page copy. Frontend exam data and backend crawler HTML
 * both read this file so crawlers see the same unique writing without JS.
 * Facts follow existing exam data / recent notifications. Do not invent
 * official rules or board affiliation.
 */
const examUniqueCopy = {
  'ssc-cgl-test': {
    "heading": "SSC CGL DEST",
    "description": "Free SSC CGL DEST practice: 15-minute typing sessions, speed and error analysis, official notice references and a preparation routine.",
    "whatDiffers": [
      "DEST is a longer data-entry task than CHSL LDC/JSA typing: the cited CGL notice specifies about 2000 key depressions over 15 minutes.",
      "DEST is qualifying and applies to all CGL posts under the cited notice, with specific exemption conditions. Higher standards apply to some posts.",
      "Treat the tool’s pass indicator and weighted errors as practice feedback. Use the applicable SSC evaluation and cutoff documents for your actual recruitment."
    ],
    "uniqueFaqs": []
  },
  'ssc-chsl-test': {
    "heading": "SSC CHSL Typing Test",
    "description": "Free SSC CHSL typing practice for LDC/JSA and DEO preparation, with speed targets, timed practice, error feedback and official notice references.",
    "whatDiffers": [
      "LDC/JSA and DEO have different patterns: the cited CHSL 2025 notice gives LDC/JSA a 10-minute typing task and DEO a 15-minute skill test.",
      "For LDC/JSA, 35 WPM English is about 10,500 KDPH and 30 WPM Hindi is about 9,000 KDPH. The application’s chosen medium matters.",
      "DEO posts can require 8,000 or 15,000 KDPH. Choose the correct post-specific pattern instead of assuming the LDC/JSA threshold applies."
    ],
    "uniqueFaqs": []
  },
  'rrb-ntpc-test': {
    heading: 'RRB NTPC Typing Test',
    description: 'RRB NTPC CBTST is 10 minutes at 30 WPM English or 25 WPM Hindi on Kruti Dev or Mangal with Remington Gail. Backspace is disabled in the live railway test.',
    whatDiffers: [
      'Railway CBTST turns Backspace and most editing keys off. SSC and most court pages still allow correction. If you practise only with Backspace, the railway hall feels like a different exam.',
      'Hindi is Kruti Dev 010 or Mangal on Remington Gail, not a free Inscript-only choice. Speed is 30 WPM English or 25 WPM Hindi over 10 minutes for clerk-typist posts.',
      'The test is qualifying for Senior Clerk, Junior Accounts Assistant, and related typist cadres. Net speed after locked keys matters more than pretty formatting.'
    ],
    uniqueFaqs: [
      { tag: 'BACKSPACE', q: 'Can I correct a typo in RRB NTPC CBTST?', a: 'In the live railway skill test Backspace is disabled. Train without editing keys, not only on SSC-style engines that allow delete.' },
      { tag: 'HINDI', q: 'Which Hindi keyboard does NTPC use?', a: 'Kruti Dev 010 or Mangal with Remington Gail layout, as notified for that CBTST cycle.' }
    ]
  },
  'junior-assistant-test': {
    heading: 'Junior Assistant Typing Test',
    description: 'Junior Assistant and junior clerk skill tests are usually qualifying at 30 WPM English or 25 WPM Hindi in 10 minutes with about 90% accuracy.',
    whatDiffers: [
      'This page is the general state and central Junior Assistant / junior clerk bar: 30 WPM English or 25 WPM Hindi in 10 minutes. Superintendent pages sit higher (35/30 WPM and tighter accuracy).',
      'It is not UPSSSC JA (5+5 minutes, both languages) and not RSMSSB LDC (marks-bearing speed plus MS Office efficiency). Those boards have their own timers.',
      'Most Junior Assistant notifications treat typing as qualifying only. A pass keeps the dossier moving; extra WPM rarely adds written-exam marks.'
    ],
    uniqueFaqs: [
      { tag: 'SPEED', q: 'What speed should a Junior Assistant target?', a: 'Plan for 30 WPM English or 25 WPM Hindi in 10 minutes unless your specific advertisement prints a different figure.' },
      { tag: 'VS SUPERINTENDENT', q: 'Is this the same as the Superintendent test?', a: 'No. Superintendent practice on this site uses 35 WPM English or 30 WPM Hindi and a 95% accuracy target.' }
    ]
  },
  'superintendent-test': {
    heading: 'Superintendent Typing Test',
    description: 'Superintendent and office-superintendent skill tests usually need 35 WPM English or 30 WPM Hindi in 10 minutes with about 95% accuracy.',
    whatDiffers: [
      'Superintendent copy is the departmental clerical bar, not Junior Assistant 30/25 WPM. Expect 35 WPM English or 30 WPM Hindi and closer to 95% accuracy.',
      'Passages are office notes, file notings, and administrative English. Court-judgment vocabulary belongs on JCA and High Court pages, not here.',
      'The test is almost always qualifying. High speed does not replace the written paper; a fail still drops the Superintendent dossier.'
    ],
    uniqueFaqs: [
      { tag: 'ACCURACY', q: 'Why is Superintendent accuracy tighter than Junior Assistant?', a: 'Office-superintendent notifications usually print a 95% accuracy / 35 WPM English bar. Junior Assistant pages on this site use 30 WPM and about 90%.' },
      { tag: 'PASSAGE', q: 'Will I get a legal judgment on this test?', a: 'Unlikely. Practise file language and office English, not Supreme Court orders.' }
    ]
  },
  'junior-court-assistant-test': {
    "heading": "Junior Court Assistant DEST",
    "description": "Junior Court Assistant typing practice on legal text, with a 10-minute timer and error analysis. Confirm the court-specific recruitment requirements.",
    "whatDiffers": [
      "This page offers general court-assistant practice. It does not assert a single recruitment pattern for all High Courts or district courts.",
      "Use the 10-minute, 35 WPM setting as a practice target. Duration, language, marks and cutoffs must come from the court’s current advertisement.",
      "For Supreme Court preparation, use the separate Supreme Court page and check the Supreme Court’s own recruitment instructions."
    ],
    "uniqueFaqs": []
  },
  'up-police-test': {
    "heading": "UP Police Typing Test",
    "description": "Independent UP Police typing practice with timed English and Hindi preparation guidance. Check the exact post and recruitment notice before choosing a target.",
    "whatDiffers": [
      "Computer Operator and ASI recruitment instructions are not interchangeable. Confirm the exact post before choosing a language, layout and duration.",
      "The linked historical UPPRPB Computer Operator technical document describes English and Hindi sessions. It does not establish the rules for every later police recruitment.",
      "The 85% accuracy indicator in this practice configuration is a TypingHub training target, not a universal UP Police cutoff."
    ],
    "uniqueFaqs": []
  },
  'bihar-police-test': {
    heading: 'Bihar Police Typing Test',
    description: 'Bihar Police BPSSC/CSBC typist and clerk skill tests are usually 10 minutes at 30 WPM English and 30 WPM Hindi on Mangal or Kruti Dev 010.',
    whatDiffers: [
      'Bihar Police asks 30 WPM in both English and Hindi over 10 minutes each. UP Police is longer (15+15) and slower on Hindi (25 WPM).',
      'Hindi may be Mangal Inscript or Kruti Dev 010. That choice is closer to UPSSSC than to railway Remington Gail with Backspace locked.',
      'Steno ASI, DEO, and police clerk notices share this speed band. Confirm whether your advertisement is qualifying only or carries skill-test marks.'
    ],
    uniqueFaqs: [
      { tag: 'SPEED', q: 'What is the Bihar Police typing speed?', a: 'Recent typist and clerk notices use 30 WPM English and 30 WPM Hindi in 10-minute slots.' },
      { tag: 'VS UP POLICE', q: 'Is this the same as UP Police typing?', a: 'No. UP Police uses 15-minute papers and 25 WPM Hindi on Mangal Inscript. Bihar Police is 10 minutes and 30 WPM Hindi.' }
    ]
  },
  'aiims-crc-test': {
    heading: 'AIIMS CRC Test',
    description: 'AIIMS CRC skill tests for JAA, LDC, DEO, and stenographer posts use 10 minutes at 35 WPM English or 30 WPM Hindi (10,500 / 9,000 KDPH) with about 95% accuracy.',
    whatDiffers: [
      'AIIMS CRC follows the 35/30 WPM and 10,500/9,000 KDPH pair used by several central bodies, but passages include hospital, reservation, and cash-counter vocabulary.',
      'Accuracy is about 95%. That is tighter than generic Junior Assistant 90% and closer to EPFO SSA than to UP Police 85%.',
      'The test is qualifying for institute clerical posts. It is not CGL DEST (2000 keys / 15 minutes) and not a marks-bearing court paper.'
    ],
    uniqueFaqs: [
      { tag: 'VOCAB', q: 'What kind of passage should I expect?', a: 'Medical-admin English: patient IDs, OPD notes, and cash/reservation clerk wording, not railway codes or High Court judgments.' },
      { tag: 'SPEED', q: 'What speed does AIIMS CRC use?', a: '35 WPM English (10,500 KDPH) or 30 WPM Hindi (9,000 KDPH) in 10 minutes on recent CRC notices.' }
    ]
  },
  'allahabad-high-court-test': {
    "heading": "Allahabad High Court Test",
    "description": "Practise Allahabad High Court typing with a 20-minute timer and legal passages. Compare dated RO/ARO guidance with the current recruitment notice.",
    "whatDiffers": [
      "This practice uses a 20-minute session. The linked 2021 RO/ARO/Computer Assistant material is a dated reference and must not be applied automatically to APS or later recruitments.",
      "Legal passages need careful handling of names, dates, references and punctuation. Review skipped text as well as speed after each session.",
      "TypingHub provides practice analytics, not an official score out of 50. Do not convert its character errors into a claimed 0.1-mark court penalty."
    ],
    "uniqueFaqs": []
  },
  'kvs-nvs-test': {
    heading: 'KVS / NVS JSA Typing Test',
    description: 'KVS and NVS Junior Secretariat Assistant typing is 35 WPM English or 30 WPM Hindi in 10 minutes, usually after a 2-minute on-screen trial.',
    whatDiffers: [
      'KVS/NVS starts with a 2-minute trial on the same terminal, then a 10-minute scored test. Most SSC and police pages have no official trial minute.',
      'Speed matches EPFO and AIIMS (35/30 WPM, 10,500/9,000 KDPH) but the employer is a school organisation. Passages are office-school English, not hospital or court text.',
      'The skill test is qualifying for JSA, LDC, and stenographer Grade-II style posts. Extra WPM does not replace the written paper.'
    ],
    uniqueFaqs: [
      { tag: 'TRIAL', q: 'What is the 2-minute KVS trial?', a: 'A short mock on the exam machine before the 10-minute paper. Use it to check layout and font, not to chase a high trial WPM.' },
      { tag: 'NVS', q: 'Is NVS different from KVS on this page?', a: 'Both use the JSA 35/30 WPM 10-minute pattern. Always read the notice you applied under.' }
    ]
  },
  'delhi-police-hcm-test': {
    heading: 'Delhi Police HCM Test',
    description: 'Delhi Police Head Constable (Ministerial) typing is a 10-minute, 25-mark speed test at 30 WPM English or 25 WPM Hindi from a printed passage.',
    whatDiffers: [
      'HCM typing carries up to 25 marks toward merit. Faster clean speed can raise the ministerial rank; SSC DEST never does that.',
      'The passage is often printed, not only on-screen. Looking up from paper to keyboard is a different skill from CGL DEST.',
      'Minimum speed is 30 WPM English or 25 WPM Hindi in 10 minutes with about 90% accuracy — closer to police clerk bars than to CHSL 35 WPM.'
    ],
    uniqueFaqs: [
      { tag: 'MARKS', q: 'Does HCM typing add marks?', a: 'Yes. Recent Head Constable (Ministerial) cycles score typing out of 25. Higher net speed can improve merit.' },
      { tag: 'PASSAGE', q: 'Is the passage on the monitor?', a: 'HCM often uses a printed sheet. Practise copying from paper, not only from an on-screen DEST box.' }
    ]
  },
  'epfo-ssa-test': {
    heading: 'EPFO SSA Test',
    description: 'EPFO Social Security Assistant skill test is run by NTA: 10 minutes at 35 WPM English or 30 WPM Hindi (10,500 / 9,000 KDPH).',
    whatDiffers: [
      'EPFO SSA is an NTA computer skill test, not an SSC DEST window. The 35/30 WPM pair matches CHSL LDC numbers, but the conducting body and login flow differ.',
      'There is no CGL-style 2000-key 15-minute DEST and no railway Backspace lock. Accuracy and KDPH on the NTA editor are what count.',
      'The paper is qualifying for Social Security Assistant. It does not add EPFO merit marks on recent cycles.'
    ],
    uniqueFaqs: [
      { tag: 'NTA', q: 'Who conducts the EPFO SSA skill test?', a: 'NTA has conducted the computer skill test for SSA recruitment. Practise the 10-minute 35/30 WPM pair, then confirm the latest EPFO notice.' },
      { tag: 'VS CHSL', q: 'Is this the same as SSC CHSL typing?', a: 'Speeds look similar (35/30 WPM), but EPFO is an NTA SSA paper, not CHSL Tier-2 Module-II, and it has no separate 15-minute DEO slot.' }
    ]
  },
  'rsmssb-ldc-test': {
    heading: 'RSMSSB LDC Test',
    description: 'RSMSSB LDC / Junior Assistant Phase-II is marks-bearing: Hindi and English speed (10 minutes each) plus a 20-minute MS Word and Excel efficiency test, 100 marks in all.',
    whatDiffers: [
      'Rajasthan LDC Phase-II is a four-session day: Hindi speed, English speed, then Word and Excel efficiency. A WPM-only mock is only half the paper.',
      'Typing speed is marks-bearing (50) and efficiency is marks-bearing (50). That is unlike SSC DEST, which never adds skill-test marks.',
      'Do not confuse this with Rajasthan High Court JJA (5+5 minutes plus a smaller efficiency sheet). RSSB LDC is the state clerk 100-mark pattern.'
    ],
    uniqueFaqs: [
      { tag: 'EFFICIENCY', q: 'Is RSMSSB LDC only a typing test?', a: 'No. After Hindi and English speed you still sit MS Word and Excel formatting for 50 of the 100 Phase-II marks.' },
      { tag: 'MARKS', q: 'Does speed add to the merit list?', a: 'Yes. Speed and efficiency marks are added on recent Grade-II / Junior Assistant cycles.' }
    ]
  },
  'upsssc-junior-assistant-test': {
    heading: 'UPSSSC Junior Assistant Test',
    description: 'UPSSSC Junior Assistant typing requires both Hindi 25 WPM (5 minutes) and English 30 WPM (5 minutes). Hindi may be Kruti Dev 010 or Mangal.',
    whatDiffers: [
      'UPSSSC JA is two short papers in one sitting: 5 minutes Hindi and 5 minutes English. The generic Junior Assistant page on this site is a single 10-minute 30/25 WPM paper.',
      'You must qualify both languages. A strong English sheet does not waive Hindi 25 WPM.',
      'Hindi font is Kruti Dev 010 (Remington) or Mangal (Inscript). That is a UP board choice, not railway Remington Gail with Backspace off.'
    ],
    uniqueFaqs: [
      { tag: 'BOTH LANGUAGES', q: 'Can I skip Hindi if my English is fast?', a: 'No. Recent UPSSSC JA notices require qualifying Hindi 25 WPM and English 30 WPM in the same session.' },
      { tag: 'TIME', q: 'Why only 5 minutes each?', a: 'UPSSSC uses short language slots, not the 10-minute or 15-minute police/SSC clocks.' }
    ]
  },
  'mp-cpct-test': {
    heading: 'MP CPCT Typing Test',
    description: 'MP CPCT is a 7-year computer-proficiency certificate: 15 minutes English at 30 WPM and 15 minutes Hindi at 20 WPM on Mangal Inscript or Remington.',
    whatDiffers: [
      'CPCT is a reusable state certificate, not a one-post skill test. The scorecard stays valid for 7 years and is reused across MP assistant, steno-typist, and DEO recruitments.',
      'Hindi minimum is 20 WPM — lower than Bihar Police 30 or UP Police 25 — but each language lasts 15 minutes and sits beside a computer-proficiency paper.',
      'Hindi layout may be Inscript or Remington Gail on Mangal. That is MP’s dual-layout habit, not KVS’s 2-minute trial plus 10-minute JSA test.'
    ],
    uniqueFaqs: [
      { tag: 'VALIDITY', q: 'How long is an MP CPCT score valid?', a: 'The official scorecard is valid for 7 years from the exam date on recent MAPIT cycles.' },
      { tag: 'HINDI SPEED', q: 'Why is Hindi only 20 WPM?', a: 'CPCT’s Hindi bar is 20 WPM over 15 minutes. Other Hindi clerk exams on this site use 25 or 30 WPM in shorter slots.' }
    ]
  },
  'psssb-clerk-test': {
    heading: 'PSSSB Clerk Test',
    description: 'PSSSB Clerk typing requires 30 WPM English and 30 WPM Punjabi on Raavi Unicode (Inscript) in 10-minute papers, with about 92% accuracy (8% errors).',
    whatDiffers: [
      'Punjab clerk typing includes Punjabi on Raavi, not Hindi Kruti Dev. If you only practised Mangal, this paper is a different keyboard.',
      'Both English and Punjabi are 30 WPM in 10 minutes. Accuracy is about 92% (8% errors), wider than SCI’s 3% and tighter than UP Police 85%.',
      'The test is qualifying for Clerk, Clerk IT, and Clerk Accounts. It is not the Punjab & Haryana High Court English-only 8% error clerk sheet.'
    ],
    uniqueFaqs: [
      { tag: 'PUNJABI', q: 'Which font is used for Punjabi?', a: 'Raavi Unicode with Inscript layout on recent PSSSB clerk notices.' },
      { tag: 'VS HIGH COURT', q: 'Is this the Chandigarh High Court clerk test?', a: 'No. Punjab & Haryana High Court clerk practice on this site is English 30 WPM with an 8% error cap and no Punjabi paper.' }
    ]
  },
  'district-court-test': {
    heading: 'District & Sessions Court Typing Test',
    description: 'District and Sessions Court clerk, copyist, and typist tests are usually 10 minutes at 30 WPM English or 25 WPM Hindi with about 90% accuracy on legal office text.',
    whatDiffers: [
      'This is subordinate judiciary clerk and copyist practice, not the Supreme Court 50-mark JCA paper and not a High Court RO 20-minute sheet.',
      'Speed is typically 30 WPM English or 25 WPM Hindi in 10 minutes with about 90% accuracy — below Delhi High Court SPA 40 WPM and below SCI’s 3% error rule.',
      'Passages are cause lists, orders, and certified-copy language. Each district court’s advertisement can still change duration or marks, so read that PDF.'
    ],
    uniqueFaqs: [
      { tag: 'VS SCI', q: 'Is district court typing the same as Supreme Court JCA?', a: 'No. SCI JCA is a 50-mark, 35 WPM, 3% error paper. District clerk tests are usually qualifying at 30/25 WPM.' },
      { tag: 'POSTS', q: 'Which posts use this pattern?', a: 'Clerk, copyist, typist, and similar District & Sessions Court cadres. Stenographer posts may add a separate shorthand paper.' }
    ]
  },
  'supreme-court-jca-test': {
    heading: 'Supreme Court JCA Typing Test',
    description: 'Supreme Court Junior Court Assistant typing is a 10-minute, 50-mark English paper at 35 WPM with a 3% error cap. Marks go to merit; 25/50 is a common qualify line.',
    whatDiffers: [
      'SCI JCA is marks-bearing out of 50. A high written score cannot hide a 20/50 typing sheet. SSC DEST never adds skill-test marks.',
      'Error cap is 3% for every category, with extra time only where PwBD rules allow. That is stricter than PSSSB 8% or UP Police 85% accuracy.',
      'The High Court Junior Court Assistant URL on this site is a different qualifying DEST. Do not treat those two pages as the same exam.'
    ],
    uniqueFaqs: [
      { tag: 'MARKS', q: 'How many marks is Supreme Court JCA typing?', a: 'The typing sheet is scored out of 50. Recent cycles expect at least 25 marks plus 35 WPM and the 3% error cap.' },
      { tag: 'VS HIGH COURT JCA', q: 'Can I use the Junior Court Assistant page instead?', a: 'Use this page for SCI. /junior-court-assistant-test is High Court and district JCA practice, not the 50-mark SCI paper.' }
    ]
  },
  'delhi-high-court-test': {
    heading: 'Delhi High Court SPA & JJA Typing Test',
    description: 'Delhi High Court skill tests use 40 WPM English for SPA/PA and 35 WPM for Judicial Assistant or Restorer in 10 minutes, with about 3% errors.',
    whatDiffers: [
      'SPA and PA sit at 40 WPM English — faster than SCI JCA 35 WPM and far above district clerk 30 WPM. Judicial Assistant and Restorer stay at 35 WPM.',
      'Error allowance is about 3%, in the same tight band as SCI, not PSSSB’s 8%.',
      'The paper is a Delhi High Court legal-assistant test, not PSSSB Punjabi clerk and not AHC’s 20-minute 50-mark RO sheet.'
    ],
    uniqueFaqs: [
      { tag: 'SPA SPEED', q: 'What speed does Delhi High Court SPA need?', a: 'Recent SPA/PA notices use 40 WPM English in 10 minutes. JA and Restorer notices use 35 WPM.' },
      { tag: 'ERRORS', q: 'How tight is the error limit?', a: 'About 3% of words typed, similar to Supreme Court JCA, not the 8% Punjab clerk cap.' }
    ]
  },
  'patna-high-court-test': {
    heading: 'Patna High Court Test',
    description: 'Patna High Court computer typing is 10 minutes at 30 WPM English and 25 WPM Hindi with about 95% net accuracy for operator, assistant, and reporter posts.',
    whatDiffers: [
      'Patna HC asks 95% accuracy. That is tighter than district clerk 90% and UP Police 85%, and it applies on both English 30 WPM and Hindi 25 WPM sheets.',
      'Duration is 10 minutes, not AHC’s 20-minute RO paper and not Bombay HC’s Marathi option.',
      'Posts include Computer Operator-cum-Typist, Assistant, Stenographer, and Court Reporter. Stenographer cadres may still add shorthand on a different day.'
    ],
    uniqueFaqs: [
      { tag: 'ACCURACY', q: 'Why does Patna High Court stress 95%?', a: 'Recent computer-operator notices print a 95% net accuracy bar with 30 WPM English and 25 WPM Hindi.' },
      { tag: 'VS DISTRICT COURT', q: 'Is this the Bihar district court clerk test?', a: 'No. District & Sessions Court practice on this site is a generic 30/25 WPM 90% clerk pattern. Patna HC is the High Court notice.' }
    ]
  },
  'rajasthan-high-court-test': {
    heading: 'Rajasthan High Court Test',
    description: 'Rajasthan High Court LDC/JJA typing is marks-bearing: 5 minutes Hindi and 5 minutes English (25+25) plus an efficiency test, often on DevLys/Kruti Dev and Calibri.',
    whatDiffers: [
      'RHC speed slots are 5 minutes per language, not RSMSSB’s 10+10 plus 20-minute Office paper. Marks are typically 25 Hindi + 25 English before efficiency.',
      'Hindi font is DevLys 010 / Kruti Dev 010 (Remington). English is often Calibri. That pairing is High Court software, not RSSB’s four-session LDC day.',
      'The efficiency sheet still matters. A WPM-only mock leaves the formatting half unpractised.'
    ],
    uniqueFaqs: [
      { tag: 'TIME', q: 'How long is Rajasthan High Court typing?', a: 'Recent LDC/JJA cycles use 5 minutes Hindi and 5 minutes English for the speed marks, then a separate efficiency test.' },
      { tag: 'VS RSMSSB', q: 'Is this the same as RSMSSB LDC?', a: 'No. RSSB LDC Phase-II is 40 minutes and 100 marks including Word/Excel. This page is the High Court JJA/LDC sheet.' }
    ]
  },
  'punjab-haryana-high-court-test': {
    heading: 'Punjab & Haryana High Court Test',
    description: 'Punjab & Haryana High Court (SSSC) clerk typing is 10 minutes at 30 WPM English with about 8% errors. It is not the PSSSB Punjabi Raavi clerk test.',
    whatDiffers: [
      'SSSC clerk typing for subordinate courts in Punjab and Haryana is English 30 WPM in 10 minutes with an 8% error cap. There is no Punjabi Raavi paper on this page.',
      'PSSSB state clerk still needs Punjabi 30 WPM on Raavi. Practising only this High Court page leaves that keyboard untested.',
      'The test is qualifying. It does not use SCI’s 50-mark scale or Delhi HC’s 40 WPM SPA bar.'
    ],
    uniqueFaqs: [
      { tag: 'LANGUAGE', q: 'Do I need Punjabi for this High Court clerk test?', a: 'The SSSC clerk pattern practised here is English 30 WPM. Punjabi Raavi belongs on the PSSSB clerk page unless your notice says otherwise.' },
      { tag: 'ERRORS', q: 'What error limit is used?', a: 'About 8% (92% accuracy) on recent clerk cycles — wider than SCI 3%, tighter than many police 85% sheets.' }
    ]
  },
  'mp-high-court-test': {
    heading: 'MP High Court Test',
    description: 'MP High Court and district-court assistant typing is often a 10-minute Hindi legal passage at 30 WPM on Kruti Dev 010 or Mangal, separate from MP CPCT’s 7-year certificate.',
    whatDiffers: [
      'This page is the High Court / district-court Hindi legal sheet (about 300–350 words, 30 WPM, 10 minutes). MP CPCT is a different 15+15 minute, 7-year proficiency exam at 30/20 WPM.',
      'A CPCT scorecard does not automatically replace this court’s own skill test unless that advertisement says so.',
      'Fonts are Kruti Dev 010 or Mangal. Passages are judicial Hindi, not CPCT’s general computer-proficiency prompts.'
    ],
    uniqueFaqs: [
      { tag: 'VS CPCT', q: 'Can I skip this test if I already have CPCT?', a: 'Only if that MP High Court or district-court notice accepts CPCT in place of its own typing sheet. Many still conduct a court exam.' },
      { tag: 'LANGUAGE', q: 'Is the paper in English?', a: 'Recent AG-3 / steno-typist court sheets are Hindi legal passages at 30 WPM. Read your notice if an English paper is also listed.' }
    ]
  },
  'bombay-high-court-test': {
    heading: 'Bombay High Court Test',
    description: 'Bombay High Court and Maharashtra district-court typing often needs 30 WPM English and/or 30 WPM Marathi in 10 minutes, with the skill test carrying up to 20 marks.',
    whatDiffers: [
      'Marathi at 30 WPM is the distinctive Bombay HC requirement. Hindi Kruti Dev practice does not train Marathi keyboard fingering.',
      'The skill test can carry 20 marks for stenographer, junior clerk, and related cadres. That is smaller than SCI 50 or AHC 50, but it is not SSC-style qualifying-only DEST.',
      'Duration is 10 minutes on court terminals. Confirm whether your notice wants English, Marathi, or both.'
    ],
    uniqueFaqs: [
      { tag: 'MARATHI', q: 'Do I need Marathi typing for Bombay High Court?', a: 'Many Bombay HC and Maharashtra district-court clerk/steno notices ask 30 WPM Marathi, sometimes in addition to 30 WPM English.' },
      { tag: 'MARKS', q: 'Does the typing test carry marks?', a: 'Recent cycles list up to 20 marks for the skill test. Check the advertisement you applied under.' }
    ]
  }
};

module.exports = { examUniqueCopy };
