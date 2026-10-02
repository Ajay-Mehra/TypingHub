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
    description: 'RRB NTPC CBTST practice: 10 minutes at 30 WPM English or 25 WPM Hindi in Kruti Dev or Mangal. Check your CEN for the exact editing-key and layout rules.',
    whatDiffers: [
      'Railway CBTST turns Backspace and most editing keys off. SSC and most court pages still allow correction. If you practise only with Backspace, the railway hall feels like a different exam.',
      'Hindi practice here uses Kruti Dev or Mangal fonts; confirm the keyboard layout in your CEN. Speed is 30 WPM English or 25 WPM Hindi over 10 minutes for clerk-typist posts.',
      'The test is qualifying for Senior Clerk, Junior Accounts Assistant, and related typist cadres. Net speed after locked keys matters more than pretty formatting.'
    ],
    uniqueFaqs: [
      { tag: 'BACKSPACE', q: 'Can I correct a typo in RRB NTPC CBTST?', a: 'In the live railway skill test Backspace is disabled. Train without editing keys, not only on SSC-style engines that allow delete.' },
      { tag: 'HINDI', q: 'Which Hindi keyboard does NTPC use?', a: 'Kruti Dev or Mangal fonts are commonly listed. The keyboard layout is set by the notice for your CBTST cycle, so check it before practising.' }
    ]
  },
  'junior-assistant-test': {
    heading: 'Junior Assistant Typing Test',
    description: 'General Junior Assistant and junior clerk typing practice. Rules differ by state and recruiting body; TypingHub uses 30 WPM English or 25 WPM Hindi in 10 minutes as a practice target.',
    whatDiffers: [
      'Junior Assistant typing rules differ by state and recruiting body. This page uses 30 WPM English or 25 WPM Hindi in 10 minutes as a TypingHub practice target, not as an official bar.',
      'It is not UPSSSC JA (5+5 minutes, both languages) and not RSMSSB LDC (marks-bearing speed plus MS Office efficiency). Those boards have their own timers.',
      'Whether typing is qualifying or marks-bearing, and what accuracy is accepted, comes from your advertisement. Read it before treating any practice score as a pass.'
    ],
    uniqueFaqs: [
      { tag: 'SPEED', q: 'What speed should a Junior Assistant target?', a: 'TypingHub suggests 30 WPM English or 25 WPM Hindi in 10 minutes as a practice target. Your recruiting body’s advertisement sets the real figure.' },
      { tag: 'VS SUPERINTENDENT', q: 'Is this the same as the Superintendent test?', a: 'No. The Superintendent page uses a higher 35/30 WPM practice target, and many Superintendent posts have no typing test at all.' }
    ]
  },
  'superintendent-test': {
    heading: 'Superintendent Typing Test',
    description: 'Superintendent typing practice on office English. Many Superintendent posts are filled by promotion or have no typing test; 35 WPM English or 30 WPM Hindi in 10 minutes is a practice target.',
    whatDiffers: [
      'Many Superintendent posts are filled by promotion or have no typing test. Where a direct-recruitment notice does include one, use 35 WPM English or 30 WPM Hindi here as a practice target.',
      'Passages are office notes, file notings, and administrative English. Court-judgment vocabulary belongs on JCA and High Court pages, not here.',
      'If your notice includes a skill test, it decides whether typing is qualifying, the speed, and the accuracy accepted. Read that before relying on any practice score.'
    ],
    uniqueFaqs: [
      { tag: 'NOTICE', q: 'Does every Superintendent recruitment have a typing test?', a: 'No. Many Superintendent posts are filled by promotion or have no typing test. The 35/30 WPM figures on this page are TypingHub practice targets; check your notification for the actual requirement.' },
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
    description: 'Bihar Police typing practice for BPSSC/CSBC typist and clerk posts: 10-minute English and Hindi sessions in Mangal or Kruti Dev. Check your advertisement for the official speed.',
    whatDiffers: [
      'Bihar Police practice here runs 10-minute English and Hindi sessions. BPSSC and CSBC advertisements set their own speed and accuracy, so take the official figure from your notice.',
      'Hindi practice can use Mangal or Kruti Dev fonts. Which layout the hall uses is a notice detail, so confirm it before you train one keyboard for weeks.',
      'Steno ASI, DEO, and police clerk notices differ. Confirm whether your advertisement is qualifying only or carries skill-test marks.'
    ],
    uniqueFaqs: [
      { tag: 'SPEED', q: 'What is the Bihar Police typing speed?', a: 'It depends on the post and the advertisement. TypingHub uses 30 WPM as a practice target for both languages; the BPSSC or CSBC notice gives the official requirement.' },
      { tag: 'VS UP POLICE', q: 'Is this the same as UP Police typing?', a: 'No. They are separate boards with separate notices. A historical UPPRPB Computer Operator document described 15-minute sessions, but check the current notice for either force.' }
    ]
  },
  'aiims-crc-test': {
    heading: 'AIIMS CRC Test',
    description: 'AIIMS CRC typing practice for JAA, LDC and DEO-style posts: 10 minutes with a 35 WPM English / 30 WPM Hindi practice target. Check your CRC notice for the official standard.',
    whatDiffers: [
      'AIIMS CRC practice uses a 35/30 WPM practice target in 10 minutes, with passages built around hospital, reservation, and cash-counter vocabulary.',
      'Speed, accuracy and whether the skill test is qualifying come from the CRC notice for your post. Treat the practice result as feedback, not a pass.',
      'It is not CGL DEST (2000 keys / 15 minutes) and not a court typing paper. Stenographer posts may follow a separate shorthand pattern.'
    ],
    uniqueFaqs: [
      { tag: 'VOCAB', q: 'What kind of passage should I expect?', a: 'Medical-admin English: patient IDs, OPD notes, and cash/reservation clerk wording, not railway codes or High Court judgments.' },
      { tag: 'SPEED', q: 'What speed does AIIMS CRC use?', a: 'TypingHub practises 35 WPM English or 30 WPM Hindi in 10 minutes. The official speed depends on the post, so check the CRC notice you applied under.' }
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
    description: 'Delhi Police Head Constable (Ministerial) typing under the SSC HCM 2025 notice: 10 minutes, minimum 30 WPM English or 25 WPM Hindi, scored up to 25 marks.',
    whatDiffers: [
      'HCM typing carries up to 25 marks under the SSC HCM 2025 notice. Faster clean speed can raise the ministerial rank; SSC DEST never does that.',
      'One word is deducted for each mistake, so net words matter more than raw speed. The 400-word English and 350-word Hindi figures are passage lengths, not words you must finish.',
      'Minimum speed is 30 WPM English or 25 WPM Hindi in 10 minutes, below the 35 WPM English bar used for CHSL LDC/JSA.'
    ],
    uniqueFaqs: [
      { tag: 'MARKS', q: 'Does HCM typing add marks?', a: 'Yes. The SSC HCM 2025 notice scores the typing test up to 25 marks, after deducting one word per mistake.' },
      { tag: 'PASSAGE', q: 'Do I have to type all 400 words?', a: 'No. About 400 words (English) or 350 words (Hindi) is the passage length. The requirement is a minimum of 30 or 25 WPM over 10 minutes.' }
    ]
  },
  'epfo-ssa-test': {
    heading: 'EPFO SSA Test',
    description: 'EPFO Social Security Assistant typing practice. The 2023 recruitment required 35 WPM English or 30 WPM Hindi (10,500 / 9,000 KDPH) as a qualifying skill test.',
    whatDiffers: [
      'EPFO SSA 2023 asked for 35 WPM English or 30 WPM Hindi (10,500 / 9,000 KDPH). The pair matches CHSL LDC numbers, but the recruitment and conducting arrangements differ.',
      'There is no CGL-style 2000-key 15-minute DEST. Practise steady net speed on a 10-minute timer and check the latest notice for the exact evaluation rules.',
      'The 2023 skill test was qualifying for Social Security Assistant, so it did not add merit marks. Confirm this again for any new cycle.'
    ],
    uniqueFaqs: [
      { tag: 'SPEED', q: 'What speed did EPFO SSA require?', a: 'The 2023 recruitment required 35 WPM English (10,500 KDPH) or 30 WPM Hindi (9,000 KDPH), and the test was qualifying. Confirm the latest EPFO notice.' },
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
      'Hindi font is Kruti Dev 010 or Mangal. Pick the one your notice and admit card allow, and practise on that layout rather than switching between them.'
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
      'Hindi minimum is 20 WPM, lower than the 25–30 WPM practice targets on other Hindi pages here, but each language lasts 15 minutes and sits beside a computer-proficiency paper.',
      'The CPCT rule book allows Hindi on Remington (GAIL) or Inscript, typed in Unicode. That dual-layout choice is specific to CPCT.'
    ],
    uniqueFaqs: [
      { tag: 'VALIDITY', q: 'How long is an MP CPCT score valid?', a: 'The official scorecard is valid for 7 years from the exam date on recent MAPIT cycles.' },
      { tag: 'HINDI SPEED', q: 'Why is Hindi only 20 WPM?', a: 'CPCT’s Hindi bar is 20 WPM over 15 minutes. Other Hindi clerk exams on this site use 25 or 30 WPM in shorter slots.' }
    ]
  },
  'psssb-clerk-test': {
    heading: 'PSSSB Clerk Test',
    description: 'PSSSB Clerk typing requires 30 WPM English and 30 WPM Punjabi on Raavi Unicode (Inscript) in 10-minute papers. Check your notice for the permitted error limit.',
    whatDiffers: [
      'Punjab clerk typing includes Punjabi on Raavi, not Hindi Kruti Dev. If you only practised Mangal, this paper is a different keyboard.',
      'Both English and Punjabi are practised at 30 WPM in 10 minutes. Take the permitted error percentage from your PSSSB notice; it is not the 3% mistake rule in SCI’s JCA notice.',
      'The test is qualifying for Clerk, Clerk IT, and Clerk Accounts. It is not the Punjab & Haryana High Court English-only 8% error clerk sheet.'
    ],
    uniqueFaqs: [
      { tag: 'PUNJABI', q: 'Which font is used for Punjabi?', a: 'Raavi Unicode with Inscript layout on recent PSSSB clerk notices.' },
      { tag: 'VS HIGH COURT', q: 'Is this the Chandigarh High Court clerk test?', a: 'No. Punjab & Haryana High Court clerk practice on this site is English 30 WPM with an 8% error cap and no Punjabi paper.' }
    ]
  },
  'district-court-test': {
    heading: 'District & Sessions Court Typing Test',
    description: 'District and Sessions Court clerk, copyist, and typist practice on legal office text, using 30 WPM English or 25 WPM Hindi in 10 minutes as a practice target.',
    whatDiffers: [
      'This is subordinate judiciary clerk and copyist practice, not the Supreme Court JCA test and not a High Court RO 20-minute sheet.',
      'The 30/25 WPM, 10-minute setting is a practice target. Each district court sets its own speed and accuracy rules, so check your notification; Delhi High Court SPA/PA asks 40 WPM.',
      'Passages are cause lists, orders, and certified-copy language. Each district court’s advertisement can still change duration or marks, so read that PDF.'
    ],
    uniqueFaqs: [
      { tag: 'VS SCI', q: 'Is district court typing the same as Supreme Court JCA?', a: 'No. The SCI JCA notice sets 35 WPM in 10 minutes with mistakes up to 3%. District clerk tests follow each court’s own advertisement.' },
      { tag: 'POSTS', q: 'Which posts use this pattern?', a: 'Clerk, copyist, typist, and similar District & Sessions Court cadres. Stenographer posts may add a separate shorthand paper.' }
    ]
  },
  'supreme-court-jca-test': {
    heading: 'Supreme Court JCA Typing Test',
    description: 'Supreme Court Junior Court Assistant typing under the Feb 2025 SCI notification: English on computer, 10 minutes, minimum 35 WPM, mistakes allowed up to 3% of the words to be typed.',
    whatDiffers: [
      'The Feb 2025 SCI notification sets an English typing test on computer: 10 minutes at a minimum of 35 WPM, with mistakes allowed up to 3% of the total words to be typed.',
      'Candidates who qualify the typing and descriptive tests are called for interview. Read the notification for anything beyond that, including any relaxation.',
      'The High Court Junior Court Assistant URL on this site is general court practice. Do not treat those two pages as the same exam.'
    ],
    uniqueFaqs: [
      { tag: 'STANDARD', q: 'What is the Supreme Court JCA typing standard?', a: 'The Feb 2025 notification lists 35 WPM minimum in 10 minutes on a computer, in English, with mistakes up to 3% of the total words to be typed.' },
      { tag: 'VS HIGH COURT JCA', q: 'Can I use the Junior Court Assistant page instead?', a: 'Use this page for SCI. /junior-court-assistant-test is general High Court and district JCA practice, not the SCI pattern.' }
    ]
  },
  'delhi-high-court-test': {
    heading: 'Delhi High Court SPA & JJA Typing Test',
    description: 'Delhi High Court 2026 notices use a qualifying 10-minute English typing test: 40 WPM for SPA/PA and 35 WPM for Junior Judicial Assistant or Restorer, with 3% mistakes allowed.',
    whatDiffers: [
      'The 2026 Delhi High Court notices make the 10-minute English typing test qualifying. SPA and PA need 40 WPM; Junior Judicial Assistant and Restorer need 35 WPM.',
      'Mistakes are allowed up to 3%, in the same band as the SCI JCA notice. Speed alone does not pass if the error count runs over.',
      'The paper is a Delhi High Court legal-assistant test, not PSSSB Punjabi clerk and not AHC’s 20-minute RO sheet.'
    ],
    uniqueFaqs: [
      { tag: 'SPA SPEED', q: 'What speed does Delhi High Court SPA need?', a: 'The 2026 notices use 40 WPM English in 10 minutes for SPA/PA and 35 WPM for JJA and Restorer. The typing test is qualifying.' },
      { tag: 'ERRORS', q: 'How tight is the error limit?', a: '3% mistakes under the 2026 notices, similar to the Supreme Court JCA rule.' }
    ]
  },
  'patna-high-court-test': {
    heading: 'Patna High Court Test',
    description: 'Patna High Court computer typing practice: 10 minutes at 30 WPM English and 25 WPM Hindi for operator, assistant, and reporter posts. Check your notice for the accuracy rule.',
    whatDiffers: [
      'Patna HC practice covers both an English 30 WPM and a Hindi 25 WPM sheet. The accuracy standard comes from your notice, so check it rather than relying on a practice percentage.',
      'Duration is 10 minutes, not AHC’s 20-minute RO paper and not Bombay HC’s Marathi option.',
      'Posts include Computer Operator-cum-Typist, Assistant, Stenographer, and Court Reporter. Stenographer cadres may still add shorthand on a different day.'
    ],
    uniqueFaqs: [
      { tag: 'ACCURACY', q: 'What accuracy does Patna High Court need?', a: 'Check your notification. The practice tool shows accuracy as feedback, but the official accuracy and evaluation rules are set by the Patna HC advertisement.' },
      { tag: 'VS DISTRICT COURT', q: 'Is this the Bihar district court clerk test?', a: 'No. District & Sessions Court practice on this site is a generic 30/25 WPM clerk pattern. Patna HC is the High Court notice.' }
    ]
  },
  'rajasthan-high-court-test': {
    heading: 'Rajasthan High Court Test',
    description: 'Rajasthan High Court LDC/JJA typing is marks-bearing: 5 minutes Hindi and 5 minutes English (25+25) plus an efficiency test, often on DevLys/Kruti Dev and Calibri.',
    whatDiffers: [
      'RHC speed slots are 5 minutes per language, not RSMSSB’s 10+10 plus 20-minute Office paper. Marks are typically 25 Hindi + 25 English before efficiency.',
      'Hindi font is often DevLys 010 / Kruti Dev 010 and English often Calibri; check your notice for the exact layout. That pairing is High Court software, not RSSB’s four-session LDC day.',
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
      'Practise it as a qualifying English sheet, then confirm the notice. It is not Delhi HC’s 40 WPM SPA/PA bar or the Supreme Court JCA pattern.'
    ],
    uniqueFaqs: [
      { tag: 'LANGUAGE', q: 'Do I need Punjabi for this High Court clerk test?', a: 'The SSSC clerk pattern practised here is English 30 WPM. Punjabi Raavi belongs on the PSSSB clerk page unless your notice says otherwise.' },
      { tag: 'ERRORS', q: 'What error limit is used?', a: 'Practice here uses an 8% error setting, wider than the 3% mistake rule in SCI’s JCA notice. Confirm the limit printed in your own clerk notice.' }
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
      'The skill test can carry 20 marks for stenographer, junior clerk, and related cadres. That makes it unlike SSC-style qualifying-only DEST, so check the marks in your notice.',
      'Duration is 10 minutes on court terminals. Confirm whether your notice wants English, Marathi, or both.'
    ],
    uniqueFaqs: [
      { tag: 'MARATHI', q: 'Do I need Marathi typing for Bombay High Court?', a: 'Many Bombay HC and Maharashtra district-court clerk/steno notices ask 30 WPM Marathi, sometimes in addition to 30 WPM English.' },
      { tag: 'MARKS', q: 'Does the typing test carry marks?', a: 'Recent cycles list up to 20 marks for the skill test. Check the advertisement you applied under.' }
    ]
  }
};

module.exports = { examUniqueCopy };
