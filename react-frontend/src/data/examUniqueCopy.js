/**
 * Distinct exam-page copy. Frontend exam data and backend crawler HTML
 * both read this file so crawlers see the same unique writing without JS.
 * Facts follow existing exam data / recent notifications. Do not invent
 * official rules or board affiliation.
 */
const examUniqueCopy = {
  'ssc-cgl-test': {
    "heading": "SSC CGL DEST",
    "pageTitle": "SSC CGL Typing Test — Free DEST Practice | TypingHub",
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
    "pageTitle": "SSC CHSL Typing Test in Hindi & English — Free Skill Test Practice | TypingHub",
    "description": "Free SSC CHSL typing practice for LDC/JSA and DEO preparation, with speed targets, timed practice, error feedback and official notice references.",
    "whatDiffers": [
      "LDC/JSA and DEO have different patterns: the cited CHSL 2026 notice gives LDC/JSA a 10-minute typing task and DEO a 15-minute skill test.",
      "For LDC/JSA, 35 WPM English is about 10,500 KDPH and 30 WPM Hindi is about 9,000 KDPH. The application’s chosen medium matters.",
      "DEO posts can require 8,000 or 15,000 KDPH. Choose the correct post-specific pattern instead of assuming the LDC/JSA threshold applies."
    ],
    "uniqueFaqs": [
      { tag: "HINDI", q: "Can I practise the SSC CHSL Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu of this test. It sets the 30 WPM Hindi target, opens on Remington GAIL (the Kruti Dev keys) and lists Hindi passages. Keep your keyboard on English; the test types the Hindi letters for the layout you pick. The SSC CHSL 2026 notice accepts Mangal font only; this test types Unicode text, which is what a Mangal console records." },
    ]
  },
  'rrb-ntpc-test': {
    heading: 'RRB NTPC Typing Test',
    pageTitle: 'RRB NTPC Typing Test in Hindi & English — Free Railway Skill Test Practice | TypingHub',
    description: 'RRB NTPC CBTST practice: 10 minutes at 30 WPM English or 25 WPM Hindi in Kruti Dev or Mangal. Check your CEN for the exact editing-key and layout rules.',
    whatDiffers: [
      'Railway CBTST turns Backspace and most editing keys off. SSC and most court pages still allow correction. If you practise only with Backspace, the railway hall feels like a different exam.',
      'Hindi practice here uses Kruti Dev or Mangal fonts; confirm the keyboard layout in your CEN. Speed is 30 WPM English or 25 WPM Hindi over 10 minutes for clerk-typist posts.',
      'The test is qualifying for typist posts: Junior Accounts Assistant cum Typist and Senior Clerk cum Typist (graduate, CEN 05/2024), and Accounts Clerk cum Typist and Junior Clerk cum Typist (undergraduate, CEN 06/2024). Net speed after locked keys matters more than pretty formatting.'
    ],
    uniqueFaqs: [
      { tag: "HINDI", q: "Can I practise the RRB NTPC Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu of this test. It sets the 25 WPM Hindi target, opens on Remington GAIL (the Kruti Dev keys) and lists Hindi passages. Keep your keyboard on English; the test types the Hindi letters for the layout you pick. RRB notices name Kruti Dev or Mangal; the Remington layout here uses the Kruti Dev keys." },
      { tag: 'BACKSPACE', q: 'Can I correct a typo in RRB NTPC CBTST?', a: 'In the live railway skill test Backspace is disabled. Train without editing keys, not only on SSC-style engines that allow delete.' },
      { tag: 'HINDI', q: 'Which Hindi keyboard does NTPC use?', a: 'Kruti Dev or Mangal fonts are commonly listed. The keyboard layout is set by the notice for your CBTST cycle, so check it before practising.' }
    ]
  },
  'junior-assistant-test': {
    heading: 'Junior Assistant Typing Test',
    pageTitle: 'Junior Assistant Typing Test in Hindi & English — Free Practice | TypingHub',
    description: 'General Junior Assistant and junior clerk typing practice. Rules differ by state and recruiting body; TypingHub uses 30 WPM English or 25 WPM Hindi in 10 minutes as a practice target.',
    whatDiffers: [
      'Junior Assistant typing rules differ by state and recruiting body. This page uses 30 WPM English or 25 WPM Hindi in 10 minutes as a TypingHub practice target, not as an official bar.',
      'It is not UPSSSC JA (5+5 minutes, both languages) and not RSSB LDC (marks-bearing speed plus efficiency papers). Those boards have their own timers.',
      'Whether typing is qualifying or marks-bearing, and what accuracy is accepted, comes from your advertisement. Read it before treating any practice score as a pass.'
    ],
    uniqueFaqs: [
      { tag: "HINDI", q: "Can I practise the Junior Assistant Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu of this test. It sets the 25 WPM Hindi target, opens on Remington GAIL (the Kruti Dev keys) and lists Hindi passages. Keep your keyboard on English; the test types the Hindi letters for the layout you pick. Check whether your notice names Kruti Dev (Remington keys) or Mangal Inscript." },
      { tag: 'SPEED', q: 'What speed should a Junior Assistant target?', a: 'TypingHub suggests 30 WPM English or 25 WPM Hindi in 10 minutes as a practice target. Your recruiting body’s advertisement sets the real figure.' },
      { tag: 'VS SUPERINTENDENT', q: 'Is this the same as the Superintendent test?', a: 'No. The Superintendent page uses a higher 35/30 WPM practice target, and many Superintendent posts have no typing test at all.' }
    ]
  },
  'superintendent-test': {
    heading: 'Superintendent Typing Test',
    pageTitle: 'Superintendent Typing Test in Hindi & English — Free Clerical Practice | TypingHub',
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
    "heading": "Junior Court Assistant Typing Test",
    "pageTitle": "Junior Court Assistant Typing Test — Free Legal Practice | TypingHub",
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
    "pageTitle": "UP Police Typing Test in Hindi & English — Free Computer Operator Practice | TypingHub",
    "description": "Independent UP Police typing practice with timed English and Hindi preparation guidance. Check the exact post and recruitment notice before choosing a target.",
    "whatDiffers": [
      "Computer Operator and ASI recruitment instructions are not interchangeable. Confirm the exact post before choosing a language, layout and duration.",
      "The linked historical UPPRPB Computer Operator technical document describes English and Hindi sessions. It does not establish the rules for every later police recruitment.",
      "The 85% accuracy indicator in this practice configuration is a TypingHub training target, not a universal UP Police cutoff."
    ],
    "uniqueFaqs": [
      { tag: "HINDI", q: "Can I practise the UP Police Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu of this test. It sets the 25 WPM Hindi target, opens on Inscript and lists Hindi passages. Keep your keyboard on English; the test types the Hindi letters for the layout you pick. The UPPRPB notice asks for Hindi in Unicode on the Inscript keyboard, so this test opens Hindi on Inscript." },
    ]
  },
  'bihar-police-test': {
    heading: 'Bihar Police Typing Test',
    pageTitle: 'Bihar Police Typing Test in Hindi & English — Free Steno & DEO Practice | TypingHub',
    description: 'Bihar Police typing practice for BPSSC/CSBC typist and clerk posts: 10-minute English and Hindi sessions in Mangal or Kruti Dev. Check your advertisement for the official speed.',
    whatDiffers: [
      'Bihar Police practice here runs 10-minute English and Hindi sessions. BPSSC and CSBC advertisements set their own speed and accuracy, so take the official figure from your notice.',
      'Hindi practice can use Mangal or Kruti Dev fonts. Which layout the hall uses is a notice detail, so confirm it before you train one keyboard for weeks.',
      'Steno ASI, DEO, and police clerk notices differ. Confirm whether your advertisement is qualifying only or carries skill-test marks.'
    ],
    uniqueFaqs: [
      { tag: "HINDI", q: "Can I practise the Bihar Police Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu of this test. It sets the 30 WPM Hindi target, opens on Remington GAIL (the Kruti Dev keys) and lists Hindi passages. Keep your keyboard on English; the test types the Hindi letters for the layout you pick. Confirm the Hindi font and layout in your BPSSC notice." },
      { tag: 'SPEED', q: 'What is the Bihar Police typing speed?', a: 'It depends on the post and the advertisement. TypingHub uses 30 WPM as a practice target for both languages; the BPSSC or CSBC notice gives the official requirement.' },
      { tag: 'VS UP POLICE', q: 'Is this the same as UP Police typing?', a: 'No. They are separate boards with separate notices. A historical UPPRPB Computer Operator document described 15-minute sessions, but check the current notice for either force.' }
    ]
  },
  'aiims-crc-test': {
    heading: 'AIIMS CRE Test',
    pageTitle: 'AIIMS CRE Typing Test in Hindi & English — Free Medical Staff Practice | TypingHub',
    description: 'AIIMS CRE typing practice for JAA, LDC and DEO-style posts: 10 minutes with a 35 WPM English / 30 WPM Hindi practice target. Check your CRE notice for the official standard.',
    whatDiffers: [
      'AIIMS CRE practice uses a 35/30 WPM practice target in 10 minutes, with passages built around hospital, reservation, and cash-counter vocabulary.',
      'Speed, accuracy and whether the skill test is qualifying come from the CRE notice for your post. Treat the practice result as feedback, not a pass.',
      'It is not CGL DEST (2000 keys / 15 minutes) and not a court typing paper. Stenographer posts may follow a separate shorthand pattern.'
    ],
    uniqueFaqs: [
      { tag: "HINDI", q: "Can I practise the AIIMS CRE Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu of this test. It sets the 30 WPM Hindi target, opens on Remington GAIL (the Kruti Dev keys) and lists Hindi passages. Keep your keyboard on English; the test types the Hindi letters for the layout you pick. Check your skill-test instructions for the font and layout your centre offers." },
      { tag: 'VOCAB', q: 'What kind of passage should I expect?', a: 'Medical-admin English: patient IDs, OPD notes, and cash/reservation clerk wording, not railway codes or High Court judgments.' },
      { tag: 'SPEED', q: 'What speed does AIIMS CRE use?', a: 'TypingHub practises 35 WPM English or 30 WPM Hindi in 10 minutes. The official speed depends on the post, so check the CRE notice you applied under.' }
    ]
  },
  'allahabad-high-court-test': {
    "heading": "Allahabad High Court Test",
    "pageTitle": "Allahabad High Court Typing Test in Hindi & English — Free Civil Court Practice | TypingHub",
    "description": "Practise Allahabad High Court typing with a 20-minute timer and legal passages. Compare dated RO/ARO guidance with the current recruitment notice.",
    "whatDiffers": [
      "This practice uses a 20-minute session. Coverage of the RO/ARO/Computer Assistant 2026 syllabus describes the same pattern as the linked 2021 material; confirm it in the notice. It does not apply automatically to APS.",
      "Legal passages need careful handling of names, dates, references and punctuation. Review skipped text as well as speed after each session.",
      "TypingHub provides practice analytics, not an official score out of 50. Do not convert its character errors into a claimed 0.1-mark court penalty."
    ],
    "uniqueFaqs": [
      { tag: "HINDI", q: "Can I practise the Allahabad High Court Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu of this test. It sets the 25 WPM Hindi target, opens on Inscript and lists Hindi passages. Keep your keyboard on English; the test types the Hindi letters for the layout you pick. The 2019 notice used Mangal on Inscript only, so this test opens Hindi on Inscript." },
    ]
  },
  'kvs-nvs-test': {
    "heading": "KVS / NVS JSA Typing Test",
    "pageTitle": "KVS & NVS Typing Test in Hindi & English — Free LDC Practice | TypingHub",
    "description": "KVS JSA and NVS Junior Assistant typing: Corrigendum-2 (04-12-2025) sets 35 WPM English or 30 WPM Hindi on computer. Practise on a 10-minute timer and confirm the test format in your notice.",
    "whatDiffers": [
      "Corrigendum-2 (04-12-2025) puts KVS JSA and NVS Junior Assistant in one row: 35 WPM English or 30 WPM Hindi on computer. The 10-minute timer here is a practice setting; confirm the test duration and any trial time in your instructions.",
      "Speed matches EPFO and AIIMS (35/30 WPM, 10,500/9,000 KDPH) but the employer is a school organisation. Passages are office-school English, not hospital or court text.",
      "The skill test is qualifying for JSA posts; stenographer posts take a shorthand test instead. Extra WPM does not replace the written paper."
    ],
    "uniqueFaqs": [
      { tag: "HINDI", q: "Can I practise the KVS / NVS Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu of this test. It sets the 30 WPM Hindi target, opens on Remington GAIL (the Kruti Dev keys) and lists Hindi passages. Keep your keyboard on English; the test types the Hindi letters for the layout you pick. Confirm the Hindi font and layout in the current KVS or NVS notice." },
      {
        "tag": "DURATION",
        "q": "How long should I practise for KVS JSA?",
        "a": "The timer here is 10 minutes. Confirm the actual typing duration in the instructions for your post and cycle."
      },
      {
        "tag": "NVS",
        "q": "Can I use the same notice for KVS and NVS?",
        "a": "Recruitment 01/2025 is a joint notice with later corrigenda. Select the correct organisation and post, and read the applicable skill-test syllabus and instructions."
      }
    ]
  },
  'delhi-police-hcm-test': {
    heading: 'Delhi Police HCM Test',
    pageTitle: 'Delhi Police Head Constable Typing Test in Hindi & English — Free Practice | TypingHub',
    description: 'Delhi Police Head Constable (Ministerial) typing under the HCM 2025 notice: 10 minutes, minimum 30 WPM English or 25 WPM Hindi, scored up to 25 marks.',
    whatDiffers: [
      'HCM typing carries up to 25 marks under the HCM 2025 notice. SSC conducts the computer-based exam, while Delhi Police conducts the typing and computer formatting tests. Faster clean speed can raise the ministerial rank; SSC DEST never does that.',
      'One word is deducted for each mistake, so net words matter more than raw speed. The 400-word English and 350-word Hindi figures are passage lengths, not words you must finish.',
      'Minimum speed is 30 WPM English or 25 WPM Hindi in 10 minutes, below the 35 WPM English bar used for CHSL LDC/JSA.'
    ],
    uniqueFaqs: [
      { tag: "HINDI", q: "Can I practise the Delhi Police HCM Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu of this test. It sets the 25 WPM Hindi target, opens on Remington GAIL (the Kruti Dev keys) and lists Hindi passages. Keep your keyboard on English; the test types the Hindi letters for the layout you pick. In this exam Hindi speed is scored out of 25 marks, so practise above the 25 WPM minimum." },
      { tag: 'MARKS', q: 'Does HCM typing add marks?', a: 'Yes. The HCM 2025 notice scores the typing test, conducted by Delhi Police, up to 25 marks, after deducting one word per mistake.' },
      { tag: 'PASSAGE', q: 'Do I have to type all 400 words?', a: 'No. About 400 words (English) or 350 words (Hindi) is the passage length. The requirement is a minimum of 30 or 25 WPM over 10 minutes.' }
    ]
  },
  'epfo-ssa-test': {
    heading: 'EPFO SSA Test',
    pageTitle: 'EPFO SSA Typing Test in Hindi & English — Free Practice | TypingHub',
    description: 'EPFO Social Security Assistant typing practice. The 2023 recruitment required 35 WPM English or 30 WPM Hindi (10,500 / 9,000 KDPH) as a qualifying skill test.',
    whatDiffers: [
      'EPFO SSA 2023 asked for 35 WPM English or 30 WPM Hindi (10,500 / 9,000 KDPH). The pair matches CHSL LDC numbers, but the recruitment and conducting arrangements differ.',
      'There is no CGL-style 2000-key 15-minute DEST. EPFO’s November 2023 notice gave 10 minutes for the passage (15 minutes for PwBD candidates eligible for a scribe); check the latest notice for the exact evaluation rules.',
      'The 2023 skill test was qualifying for Social Security Assistant, so it did not add merit marks. Confirm this again for any new cycle.'
    ],
    uniqueFaqs: [
      { tag: "HINDI", q: "Can I practise the EPFO SSA Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu of this test. It sets the 30 WPM Hindi target, opens on Remington GAIL (the Kruti Dev keys) and lists Hindi passages. Keep your keyboard on English; the test types the Hindi letters for the layout you pick. Request Hindi as your notice describes, and practise the layout you will use." },
      { tag: 'SPEED', q: 'What speed did EPFO SSA require?', a: 'The 2023 recruitment required 35 WPM English (10,500 KDPH) or 30 WPM Hindi (9,000 KDPH), and the test was qualifying. Confirm the latest EPFO notice.' },
      { tag: 'VS CHSL', q: 'Is this the same as SSC CHSL typing?', a: 'Speeds look similar (35/30 WPM), but EPFO is an NTA SSA paper, not CHSL Tier-II Section-IV, and it has no separate 15-minute DEO slot.' }
    ]
  },
  'rsmssb-ldc-test': {
    "heading": "RSMSSB LDC Test",
    "pageTitle": "RSMSSB LDC Typing Test in Hindi & English — Free Rajasthan Practice | TypingHub",
    "description": "RSSB Clerk Grade-II / Junior Assistant typing practice, with separate guidance for typing speed and the recruitment’s efficiency component.",
    "whatDiffers": [
      "This page runs one typing attempt. An RSSB recruitment scheme can include separate speed and efficiency components.",
      "A WPM report measures typing practice; it does not award marks for an efficiency task.",
      "RSSB state recruitment and Rajasthan High Court recruitment are separate. Read the correct board’s instructions."
    ],
    "uniqueFaqs": [
      { tag: "HINDI", q: "Can I practise the RSMSSB LDC Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu of this test. It sets the marks per correct word Hindi target, opens on Remington GAIL (the Kruti Dev keys) and lists Hindi passages. Keep your keyboard on English; the test types the Hindi letters for the layout you pick. RSSB uses DevLys 010, which is typed on the same Remington keys; matra mistakes count as errors." },
    ]
  },
  'upsssc-junior-assistant-test': {
    "heading": "UPSSSC Junior Assistant Test",
    "pageTitle": "UPSSSC Junior Assistant Typing Test in Hindi & English — Free UP Practice | TypingHub",
    "description": "UPSSSC Junior Assistant typing practice with a short timer, Hindi and English preparation guidance and practice error analysis.",
    "whatDiffers": [
      "Short 5-minute attempts help you practise a controlled pace. The timer here is a practice setting; check the allotted time for your recruitment.",
      "Track Hindi and English attempts separately, and verify which language tests your advertisement requires.",
      "UPSSSC recruitment-specific input and evaluation instructions take precedence over this practice report."
    ],
    "uniqueFaqs": [
      { tag: "HINDI", q: "Can I practise the UPSSSC Junior Assistant Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu of this test. It sets the 25 WPM Hindi target, opens on Remington GAIL (the Kruti Dev keys) and lists Hindi passages. Keep your keyboard on English; the test types the Hindi letters for the layout you pick. Published coverage mentions Kruti Dev 010 or Mangal Inscript; switch Layout to Inscript if you chose Mangal." },
    ]
  },
  'mp-cpct-test': {
    heading: 'MP CPCT Typing Test',
    pageTitle: 'MP CPCT Typing Test in Hindi & English — Free 15-Minute Practice | TypingHub',
    description: 'MP CPCT is a 7-year computer-proficiency certificate: 15 minutes English at 30 WPM and 15 minutes Hindi at 20 WPM on Mangal Inscript or Remington.',
    whatDiffers: [
      'CPCT is a reusable state certificate, not a one-post skill test. The scorecard stays valid for 7 years and is reused across MP assistant, steno-typist, and DEO recruitments.',
      'Hindi minimum is 20 WPM, lower than the 25–30 WPM practice targets on other Hindi pages here, but each language lasts 15 minutes and sits beside a computer-proficiency paper.',
      'The CPCT rule book allows Hindi on Remington (GAIL) or Inscript, typed in Unicode. That dual-layout choice is specific to CPCT.'
    ],
    uniqueFaqs: [
      { tag: "HINDI", q: "Can I practise the MP CPCT Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu of this test. It sets the 20 net WPM Hindi target, opens on Remington GAIL (the Kruti Dev keys) and lists Hindi passages. Keep your keyboard on English; the test types the Hindi letters for the layout you pick. CPCT records Hindi in Unicode on Remington GAIL or Inscript, the one you chose when you applied; practise that layout." },
      { tag: 'VALIDITY', q: 'How long is an MP CPCT score valid?', a: 'The official scorecard is valid for 7 years from the exam date on recent MAPIT cycles.' },
      { tag: 'HINDI SPEED', q: 'Why is Hindi only 20 WPM?', a: 'CPCT’s Hindi bar is 20 WPM over 15 minutes. Other Hindi clerk exams on this site use 25 or 30 WPM in shorter slots.' }
    ]
  },
  'psssb-clerk-test': {
    "heading": "PSSSB Clerk Test",
    "pageTitle": "PSSSB Clerk Typing Test — Free Punjab Practice | TypingHub",
    "description": "PSSSB Clerk typing practice with a 10-minute timer, 30 WPM target and English/Punjabi preparation guidance. Confirm official rules in your notice.",
    "whatDiffers": [
      "Punjabi preparation needs the input layout specified by Punjab SSSB; Hindi practice alone does not replace it.",
      "The 30 WPM and 92% accuracy figures here are practice targets, not a verified current recruitment cutoff.",
      "Punjab SSSB and SSSC court recruitment are different. Check the recruiting body on your application."
    ],
    "uniqueFaqs": []
  },
  'district-court-test': {
    heading: 'District & Sessions Court Typing Test',
    pageTitle: 'District Court Legal Typing Test in Hindi & English — Free Practice | TypingHub',
    description: 'District and Sessions Court clerk, copyist, and typist practice on legal office text, using 30 WPM English or 25 WPM Hindi in 10 minutes as a practice target.',
    whatDiffers: [
      'This is subordinate judiciary clerk and copyist practice, not the Supreme Court JCA test and not a High Court RO 20-minute sheet.',
      'The 30/25 WPM, 10-minute setting is a practice target. Each district court sets its own speed and accuracy rules: Delhi District Courts JJA (DSSSB Advt 04/2026) needs 40 WPM in English, so use the DSSSB JJA page for that recruitment.',
      'Passages are cause lists, orders, and certified-copy language. Each district court’s advertisement can still change duration or marks, so read that PDF.'
    ],
    uniqueFaqs: [
      { tag: "HINDI", q: "Can I practise the District Court Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu of this test. It sets the 25 WPM Hindi target, opens on Remington GAIL (the Kruti Dev keys) and lists Hindi passages. Keep your keyboard on English; the test types the Hindi letters for the layout you pick. District courts follow their own High Court's rules; check the font and layout in your notice." },
      { tag: 'VS SCI', q: 'Is district court typing the same as Supreme Court JCA?', a: 'No. The SCI JCA notice sets 35 WPM in 10 minutes with mistakes up to 3%. District clerk tests follow each court’s own advertisement.' },
      { tag: 'POSTS', q: 'Which posts use this pattern?', a: 'Clerk, copyist, typist, and similar District & Sessions Court cadres. Stenographer posts may add a separate shorthand paper.' }
    ]
  },
  'supreme-court-jca-test': {
    heading: 'Supreme Court JCA Typing Test',
    pageTitle: 'Supreme Court JCA Typing Test — Free SCI Practice | TypingHub',
    description: 'Supreme Court JCA typing under notice F.6/2026-SC(RC) of 30 Sep 2026: English on computer, 35 WPM in 10 minutes, 50 marks (25 to qualify), 3% mistakes.',
    whatDiffers: [
      'Notice F.6/2026-SC(RC) of 30 September 2026 sets a Typing Speed Test on computer in English: 10 minutes at a minimum of 35 WPM, with mistakes allowed up to 3% of the total words typed.',
      'The typing test now carries 50 marks, with 25 as the minimum qualifying marks. The February 2025 notice did not state typing marks, so use the 2026 scheme for this cycle.',
      'The High Court Junior Court Assistant URL on this site is general court practice. Do not treat those two pages as the same exam.'
    ],
    uniqueFaqs: [
      { tag: 'STANDARD', q: 'What is the Supreme Court JCA typing standard?', a: 'The 30 September 2026 notice lists a 10-minute English typing test on computer at a minimum of 35 WPM, for 50 marks with 25 to qualify, and mistakes allowed up to 3% of the total words typed.' },
      { tag: 'VS HIGH COURT JCA', q: 'Can I use the Junior Court Assistant page instead?', a: 'Use this page for SCI. /junior-court-assistant-test is general High Court and district JCA practice, not the SCI pattern.' }
    ]
  },
  'delhi-high-court-test': {
    heading: 'Delhi High Court SPA & JJA Typing Test',
    pageTitle: 'Delhi High Court Typing Test — Free JJA Practice | TypingHub',
    description: 'Delhi High Court 2026 notices use a qualifying 10-minute English typing test: 40 WPM for SPA/PA and 35 WPM for Junior Judicial Assistant or Restorer, with 3% mistakes allowed.',
    whatDiffers: [
      'The 2026 Delhi High Court notices make the 10-minute English typing test qualifying. SPA and PA need 40 WPM; Junior Judicial Assistant and Restorer need 35 WPM. Speed is counted as characters with space for SPA/PA as well as JJA.',
      'Mistakes are allowed up to 3%, in the same band as the SCI JCA notice. Speed alone does not pass if the error count runs over.',
      'The paper is a Delhi High Court legal-assistant test, not PSSSB Punjabi clerk and not AHC’s 20-minute RO sheet.'
    ],
    uniqueFaqs: [
      { tag: 'SPA SPEED', q: 'What speed does Delhi High Court SPA need?', a: 'The 2026 notices use 40 WPM English in 10 minutes for SPA/PA and 35 WPM for JJA and Restorer. The typing test is qualifying.' },
      { tag: 'ERRORS', q: 'How tight is the error limit?', a: '3% mistakes under the 2026 notices, similar to the Supreme Court JCA rule.' }
    ]
  },
  'patna-high-court-test': {
    "heading": "Patna High Court Test",
    "pageTitle": "Patna High Court Computer Operator Typing in Hindi & English — Free Practice | TypingHub",
    "description": "Patna High Court typing practice with a post-specific reference to the Computer Operator-cum-Typist 2026 scheme.",
    "whatDiffers": [
      "The COT 2026 notice lists 400 English words at 40 WPM and 300 Hindi words at 30 WPM, with 10 minutes per language.",
      "The COT 2026 minimum accuracy is 90% English and 85% Hindi. The 95% target in this tool is a separate practice setting.",
      "This COT scheme does not establish the rules for Assistant or Stenographer recruitment. Check the named post."
    ],
    "uniqueFaqs": [
      { tag: "HINDI", q: "Can I practise the Patna High Court Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu of this test. It sets the 30 WPM with 85% accuracy Hindi target, opens on Remington GAIL (the Kruti Dev keys) and lists Hindi passages. Keep your keyboard on English; the test types the Hindi letters for the layout you pick. The PHC/02/2026 advertisement names Remington GAIL with the Mangal font." },
      {
        "tag": "SCOPE",
        "q": "Does the COT scheme apply to all Patna High Court posts?",
        "a": "No. It is the Computer Operator-cum-Typist 2026 scheme. Other posts require their own advertisements."
      }
    ]
  },
  'rajasthan-high-court-test': {
    "heading": "Rajasthan High Court Test",
    "pageTitle": "Rajasthan High Court LDC Typing Test in Hindi & English — Free RHC Practice | TypingHub",
    "description": "Rajasthan High Court typing practice on legal text with a 5-minute practice timer. Check the post-specific typing and efficiency scheme.",
    "whatDiffers": [
      "The 5-minute timer here is a short practice session, not a statement of the full recruitment-test duration.",
      "JJA, JA, Clerk and district-court advertisements need to be checked separately for languages, layout and marks.",
      "If your notice includes efficiency tasks, prepare those separately from typing speed."
    ],
    "uniqueFaqs": [
      { tag: "HINDI", q: "Can I practise the Rajasthan High Court Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu of this test. It sets the 25 WPM Hindi target, opens on Remington GAIL (the Kruti Dev keys) and lists Hindi passages. Keep your keyboard on English; the test types the Hindi letters for the layout you pick. The court has used Kruti Dev 010, which is typed on the same Remington keys." },
    ]
  },
  'punjab-haryana-high-court-test': {
    heading: 'Punjab & Haryana High Court Test',
    pageTitle: 'Punjab & Haryana High Court Clerk Typing Test — Free Practice | TypingHub',
    description: 'Punjab & Haryana High Court (SSSC) clerk typing practice: a 2019 SSSC notice set 10 minutes at 30 WPM net in English on a 600–700 word passage. Confirm your own notice. Not the PSSSB Punjabi clerk test.',
    whatDiffers: [
      'A 2019 SSSC notice for subordinate-court clerks (U.T. Chandigarh) set English 30 WPM net in 10 minutes, worked out as (words typed − mistakes) / 10 on a 600–700 word passage. That test was qualifying and also had an Excel part. Later notices can differ, so confirm yours. There is no Punjabi Raavi paper on this page.',
      'PSSSB state clerk is reported to need Punjabi 30 WPM on Raavi as well. Practising only this High Court page leaves that keyboard untested.',
      'Practise it as a qualifying English sheet, then confirm the notice. It is not Delhi HC’s 40 WPM SPA/PA bar or the Supreme Court JCA pattern.'
    ],
    uniqueFaqs: [
      { tag: 'LANGUAGE', q: 'Do I need Punjabi for this High Court clerk test?', a: 'The 2019 SSSC clerk pattern practised here is English 30 WPM. Punjabi Raavi belongs on the PSSSB clerk page unless your notice says otherwise.' },
      { tag: 'ERRORS', q: 'How are mistakes counted?', a: 'The 2019 SSSC notice deducted mistakes from words typed: speed = (words − mistakes) / 10, with 30 WPM net to qualify. Confirm the method printed in your own clerk notice.' }
    ]
  },
  'mp-high-court-test': {
    "heading": "MP High Court Test",
    "pageTitle": "MP High Court AG3 Hindi Typing Test — Free Practice | TypingHub",
    "description": "MP High Court Assistant Grade-III typing practice. The 2026 advertisement sets a 10-minute Hindi typing skill test of about 350 words for 50 marks.",
    "whatDiffers": [
      "The Assistant Grade-III 2026 advertisement (No. 614/Exam/2026, district courts) sets a Hindi-only skill test of about 350 words in 10 minutes for 50 marks, on computer in Remington Gail. Merit is based on this test alone.",
      "It deducts 0.50 marks per omitted word or error and 0.10 per Backspace; Delete, arrow keys and mouse are disabled. The older JJA 2022 scheme (Hindi 300 + English 350 words, 40 marks each) is a different post.",
      "MP CPCT is a separate proficiency certificate; it replaces a court skill test only if the advertisement explicitly accepts it."
    ],
    "uniqueFaqs": [
      { tag: "HINDI", q: "Can I practise the MP High Court Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu of this test. It sets the about 350 words in 10 minutes Hindi target, opens on Remington GAIL (the Kruti Dev keys) and lists Hindi passages. Keep your keyboard on English; the test types the Hindi letters for the layout you pick. The Assistant Grade III test is in Hindi only on Remington GAIL, so this test opens in Hindi." },
      {
        "tag": "REFERENCE",
        "q": "Is the JJA 2022 pattern the AG-III pattern?",
        "a": "No. AG-III 2026 is a Hindi-only 50-mark skill test. JJA 2022 tested Hindi and English separately. Use the notice for your post."
      }
    ]
  },
  'bombay-high-court-test': {
    "heading": "Bombay High Court Test",
    "pageTitle": "Bombay High Court Clerk Typing Test — Free Legal Practice | TypingHub",
    "description": "Bombay High Court typing preparation on legal text. Check the recruiting establishment’s notice for English or Marathi requirements.",
    "whatDiffers": [
      "The High Court and Maharashtra district courts publish separate recruitment instructions; do not combine their standards.",
      "Confirm whether the post requires English, Marathi or both before choosing keyboard drills.",
      "The practice timer and score here do not establish official marks or the order of language tests."
    ],
    "uniqueFaqs": []
  },
  // Pages added 9 Oct 2026. Facts come from docs/exam-research-2026-10-09
  // (official notices); where a notice is silent, the copy says so.
  'capf-hcm-test': {
    heading: 'CAPF HCM Typing Test',
    pageTitle: 'CAPF HCM Typing Test in Hindi & English — Free 35 WPM Practice | TypingHub',
    description: 'CAPF Head Constable (Ministerial) typing practice: 35 WPM English in 10 minutes, mistakes up to 5% allowed, per the 2024 MHA common recruitment notice.',
    whatDiffers: [
      'One rule set covers HC (Ministerial) in BSF, CRPF, ITBP, CISF and SSB and Havildar (Clerk) in Assam Rifles, because the 2024 recruitment is a single MHA notice with BSF as the nodal force. Older force-specific notices used different rules.',
      'Mistakes up to 5% of the words typed are allowed. For each mistake beyond that, 10 words are taken off the total typed, so a few extra errors cost far more than a slower pace.',
      'The speed is 35 WPM English (10,500 KDPH) or 30 WPM Hindi in Mangal, against 30 / 25 WPM for Delhi Police HCM. The test is qualifying; ranking comes from the CBT.'
    ],
    uniqueFaqs: [
      { tag: "HINDI", q: "Can I practise the CAPF HCM Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu of this test. It sets the 30 WPM Hindi target, opens on Remington GAIL (the Kruti Dev keys) and lists Hindi passages. Keep your keyboard on English; the test types the Hindi letters for the layout you pick. The CRPF notice allows Mangal with the Remington GAIL layout only." },
      { tag: 'VS DELHI POLICE', q: 'Is CAPF HCM typing the same as Delhi Police HCM?', a: 'No. CAPF HC (Ministerial) needs 35 WPM English or 30 WPM Hindi and the test is qualifying. Delhi Police HCM needs 30 / 25 WPM and its typing test carries marks. Practise the one you applied for.' },
      { tag: 'DATE', q: 'When is the CAPF HCM typing test?', a: 'The skill test is the stage after the CBT, which was held on 2 and 3 September 2026. Its date had not been announced when this page was checked on 9 October 2026; watch the BSF recruitment portal.' }
    ]
  },
  'dsssb-jja-test': {
    heading: 'DSSSB JJA Typing Test',
    pageTitle: 'DSSSB JJA Typing Test — Free 40 WPM Practice | TypingHub',
    description: 'Delhi District Courts Junior Judicial Assistant typing practice for DSSSB Advt 04/2026: English on computer at 40 WPM, a qualifying test, on legal passages.',
    whatDiffers: [
      'DSSSB Advt 04/2026 (Post Code 806/26) asks Junior Judicial Assistants for 40 WPM on computer, in English only. That is higher than Delhi High Court JJA (35 WPM) and the 30 WPM practice target on the generic District Court page.',
      'The typing test is qualifying. Final merit comes from the Tier-II descriptive test and the interview, so extra speed does not add marks.',
      'Advt 04/2026 does not state the test duration, how mistakes are counted or whether Backspace works. The previous cycle’s instructions (Post Code 802/24) gave 10 minutes, so this page uses a 10-minute timer; check the instructions DSSSB issues for 806/26.'
    ],
    uniqueFaqs: [
      { tag: 'SPEED', q: 'What typing speed does DSSSB JJA need?', a: 'Advt 04/2026 asks for at least 40 words per minute on computer, in English. The skill test is qualifying.' },
      { tag: 'DURATION', q: 'How long is the DSSSB JJA typing test?', a: 'Advt 04/2026 does not state it. The previous cycle’s instructions (Post Code 802/24) gave 10 minutes. Check the instructions published for Post Code 806/26 before the test.' }
    ]
  },
  'dsssb-ldc-test': {
    heading: 'DSSSB LDC Typing Test',
    pageTitle: 'DSSSB LDC Typing Test in Hindi & English — Free 35 WPM Practice | TypingHub',
    description: 'DSSSB LDC, Junior Assistant and Grade-IV typing practice: 35 WPM English or 30 WPM Hindi in 10 minutes, screen-to-screen on computer (Advt 05/2023).',
    whatDiffers: [
      'Advt 05/2023 (Post Code 802/23) sets 35 WPM English or 30 WPM Hindi (10,500 / 9,000 key depressions per hour). The language is chosen in the application, with English as the default.',
      'The test runs on computer in screen-to-screen mode for 10 minutes (15 minutes for PwBD candidates). It is a pass/fail stage; merit comes from the one-tier written exam.',
      'The cited documents do not state how mistakes are counted or whether Backspace works. Check the instructions DSSSB issues with your admit card before relying on any correction habit.'
    ],
    uniqueFaqs: [
      { tag: "HINDI", q: "Can I practise the DSSSB LDC Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu of this test. It sets the 30 WPM Hindi target, opens on Remington GAIL (the Kruti Dev keys) and lists Hindi passages. Keep your keyboard on English; the test types the Hindi letters for the layout you pick. DSSSB has named Kruti Dev for Hindi, which is typed on the same Remington keys." },
      { tag: 'SCREEN-TO-SCREEN', q: 'What does screen-to-screen mode mean?', a: 'The passage appears on the computer screen and you type it on the same computer, rather than copying from a printed sheet. DSSSB’s typing-test instructions use this mode.' },
      { tag: 'DATE', q: 'Is a DSSSB typing test coming up?', a: 'The typing test for Advt 05/2023 was held from 27 to 31 July 2026. No new DSSSB clerical typing test had been announced when this page was checked on 9 October 2026.' }
    ]
  },
  'hprca-clerk-test': {
    heading: 'HPRCA JOA (IT) & Clerk Typing Test',
    pageTitle: 'HPRCA JOA IT & Clerk Typing Test in Hindi & English — Free Practice | TypingHub',
    description: 'HPRCA Himachal JOA (IT) and Clerk typing practice: 30 WPM English or 25 WPM Hindi on computer, a qualifying skill test. Duration and error rules unstated.',
    whatDiffers: [
      'Both HPRCA posts ask for 30 WPM English or 25 WPM Hindi on computer: Junior Office Assistant (IT) under Advt 01/2026 and Clerk under Advt 13/2026. You type in one language, unlike the HP district court Clerk test, which needs both.',
      'Advt 13/2026 says the skill test is of qualifying nature. The adverts read for this page do not state the duration, how mistakes are counted or whether Backspace works, so the 10-minute timer here is a practice setting.',
      'The JOA (IT) CBT was held from 28 September to 1 October 2026, so the typing test is the next stage; its date had not been announced on 9 October 2026.'
    ],
    uniqueFaqs: [
      { tag: "HINDI", q: "Can I practise the HPRCA Clerk Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu of this test. It sets the 25 WPM Hindi target, opens on Remington GAIL (the Kruti Dev keys) and lists Hindi passages. Keep your keyboard on English; the test types the Hindi letters for the layout you pick. Confirm the Hindi font and layout in your HPRCA notice." },
      { tag: 'VS HP COURT', q: 'Is HPRCA typing the same as the HP High Court clerk test?', a: 'No. HPRCA accepts 30 WPM English or 25 WPM Hindi. The HP district court Clerk test needs both languages, allows only 10% mistakes and lasts 10 minutes per test.' },
      { tag: 'DURATION', q: 'How long is the HPRCA typing test?', a: 'The advertisements read for this page do not state it. Check the typing-test notice HPRCA issues for your post code; the 10-minute timer here is only a practice setting.' }
    ]
  },
  'hp-court-clerk-test': {
    heading: 'HP District Court Clerk Typing Test',
    pageTitle: 'HP Court Clerk Typing Test in Hindi & English — Free Practice | TypingHub',
    description: 'HP District Judiciary Clerk typing practice: 30 WPM English and 25 WPM Hindi (Kruti Dev 10) are both required, 10 minutes each, only 10% mistakes allowed.',
    whatDiffers: [
      'The High Court of Himachal Pradesh requires both languages: 30 WPM in English and 25 WPM in Hindi on computer, using the Kruti Dev 10 font. This page practises the English half only.',
      'Each typing test lasts 10 minutes and only 10% mistakes are permitted. The instructions do not say how mistakes are counted. The test is merely qualifying; merit comes from the written test.',
      'The High Court supplies the typing software and keyboards, and candidates may not bring their own. Practise on a standard full-size keyboard rather than a laptop keyboard.'
    ],
    uniqueFaqs: [
      { tag: "HINDI", q: "Can I practise the HP Court Clerk Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu of this test. It sets the 25 WPM, 10% mistakes allowed Hindi target, opens on Remington GAIL (the Kruti Dev keys) and lists Hindi passages. Keep your keyboard on English; the test types the Hindi letters for the layout you pick. The HP High Court instructions name Kruti Dev 10, typed on the same Remington keys." },
      { tag: 'HINDI', q: 'Do I need Hindi typing for HP court Clerk?', a: 'Yes. Advt DJ-ADVT./2026 (1) requires 30 WPM in English and 25 WPM in Hindi on computer, in Kruti Dev 10. Both tests must be qualified.' },
      { tag: 'ERRORS', q: 'How many mistakes are allowed?', a: 'The typing-test instructions permit only 10% mistakes. They do not explain how mistakes are counted, so keep your practice accuracy well above 90%.' }
    ]
  },
  'telangana-court-typist-test': {
    heading: 'Telangana Court Typist Test',
    pageTitle: 'Telangana Court Typist Test — Free Practice | TypingHub',
    description: 'Telangana District Judiciary Typist and Copyist practice: a 10-minute English typing test on computer at 45 WPM for 100 marks, per Notification 3/2026.',
    whatDiffers: [
      'The skill test decides selection. Notification 3/2026 sets a 10-minute English typing test on computer at 45 WPM for 100 marks, and the method of recruitment has no written exam.',
      'Minimum qualifying marks are 40% for OC/EWS, 35% for BC and 30% for SC/ST/PH. The score decides selection, unlike a pass/fail CAPF or SSC typing test, so treat every practice run as a scored one.',
      'The notification does not state how mistakes are counted, whether Backspace works or the passage length. Check the hall-ticket instructions; AP’s district courts, for comparison, disable Backspace.'
    ],
    uniqueFaqs: [
      { tag: 'MARKS', q: 'Is the Telangana court typing test qualifying or for marks?', a: 'For marks. Notification 3/2026 gives the English typing test 100 marks, and the minimum marks are 40% (OC/EWS), 35% (BC) and 30% (SC/ST/PH).' },
      { tag: 'NEXT CYCLE', q: 'When is the next Telangana Typist notification?', a: 'Not announced. Notifications came in January 2025 and January 2026, and the 2026 test was held on 10 April 2026. Watch the High Court recruitment page.' }
    ]
  },
  'ap-court-typist-test': {
    heading: 'AP Court Typist Test',
    pageTitle: 'AP Court Typist Test — Free No-Backspace Mock | TypingHub',
    description: 'AP District Judiciary Typist and Copyist practice: 10-minute English test on computer with Backspace disabled and a 450-word cap. No WPM figure is published.',
    whatDiffers: [
      'Backspace, Ctrl and arrow keys do not work in the AP High Court’s typing test, so this page locks Backspace off. You cannot go back to fix a word; accuracy has to come first time.',
      'You may type up to 450 words only, in 10 minutes. The official notices publish no WPM figure, so this page sets no speed target and reports your speed and accuracy instead.',
      'The skill test carries 50 marks and the merit list is drawn on skill-test marks; the 80-question CBT is for shortlisting only. Minimum marks are 40% OC/EWS, 35% BC and 30% SC/ST/PwBD.'
    ],
    uniqueFaqs: [
      { tag: 'BACKSPACE', q: 'Can I use Backspace in the AP court typing test?', a: 'No. The official typing instructions say the Backspace key will not work, and Ctrl and arrow keys are disabled too. This practice page locks Backspace off to match.' },
      { tag: 'SPEED', q: 'What WPM do AP district courts require?', a: 'The 2025 notices do not publish a WPM figure. Eligibility is the AP Government Technical Examination in English Typewriting (Higher Grade), and the skill test is marked out of 50.' }
    ]
  },
  'csir-jsa-test': {
    heading: 'CSIR JSA Typing Test',
    pageTitle: 'CSIR JSA Typing Test in Hindi & English — Free 35 WPM Practice | TypingHub',
    description: 'CSIR Junior Secretariat Assistant typing practice: 35 WPM English or 30 WPM Hindi in 10 minutes, with 5% (or 7%) of mistakes ignored under CSIR rules.',
    whatDiffers: [
      'CSIR follows SSC methodology. Words are key strokes divided by 5, and net speed is words per minute minus mistakes beyond the allowance: 5% for UR/OBC/SC/OH/VH and 7% for ST/HH/ESM candidates.',
      'CSIR’s worked example: 1,600 strokes is 320 words, or 32 WPM. With 19 mistakes, 16 are ignored and 3 count, so the net speed is 29 WPM, short of 35.',
      'Each lab advertises and runs its own test, and the format differs. CSIR-CDRI’s 2025 instructions disallowed Backspace, so practise with it off if your lab’s instructions say so.'
    ],
    uniqueFaqs: [
      { tag: "HINDI", q: "Can I practise the CSIR JSA Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu of this test. It sets the 30 WPM Hindi target, opens on Remington GAIL (the Kruti Dev keys) and lists Hindi passages. Keep your keyboard on English; the test types the Hindi letters for the layout you pick. CSIR notices have offered Mangal (Remington, GAIL, CBI) and Kruti Dev; check your laboratory's notice." },
      { tag: 'MISTAKES', q: 'What is a full and a half mistake in CSIR JSA typing?', a: 'CSIR-CMERI’s 2025 instructions count an omitted, substituted or added word as a full mistake, and spacing, spelling or capitalisation errors as half mistakes.' },
      { tag: 'BACKSPACE', q: 'Is Backspace allowed in the CSIR JSA typing test?', a: 'It depends on the lab. CSIR-CDRI’s 2025 instructions said Backspace was not allowed; the other lab instructions read for this page do not say. Check your lab’s notice.' }
    ]
  },
  'emrs-jsa-test': {
    heading: 'EMRS JSA Typing Test',
    pageTitle: 'EMRS JSA Typing Test in Hindi & English — Free 35 WPM Practice | TypingHub',
    description: 'EMRS (NESTS) Junior Secretariat Assistant typing practice: 35 WPM English or 30 WPM Hindi on computer, a qualifying skill test after the Tier-II result.',
    whatDiffers: [
      'The ESSE-2025 bulletin asks JSA candidates for 35 WPM in English or 30 WPM in Hindi, tested on computer. The skill test is qualifying.',
      'Candidates are called at 1:3 on Tier-II marks for 228 JSA posts. NESTS’s notice of 5 September 2026 says the skill-test schedule will be notified later.',
      'NESTS has not published the duration, how mistakes are counted or the Backspace rule, so the 10-minute timer here is a practice setting borrowed from similar 35 / 30 WPM tests.'
    ],
    uniqueFaqs: [
      { tag: "HINDI", q: "Can I practise the EMRS JSA Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu of this test. It sets the 30 WPM Hindi target, opens on Remington GAIL (the Kruti Dev keys) and lists Hindi passages. Keep your keyboard on English; the test types the Hindi letters for the layout you pick. Confirm the Hindi font and layout in the current EMRS notice." },
      { tag: 'VS KVS', q: 'Is EMRS JSA typing the same as KVS JSA?', a: 'The speeds match: 35 WPM English or 30 WPM Hindi. They are separate recruitments with separate notices, so check the EMRS skill-test notice for its duration and rules.' },
      { tag: 'DATE', q: 'When is the EMRS JSA skill test?', a: 'Not yet announced. The Tier-II JSA result notice dated 5 September 2026 says the skill-test schedule will be notified subsequently.' }
    ]
  },
  'wbpsc-clerkship-test': {
    heading: 'WBPSC Clerkship Typing Test',
    pageTitle: 'WBPSC Clerkship Typing Test — Free Practice | TypingHub',
    description: 'WBPSC Clerkship typing practice: the computer typing test needs 20 WPM in English or 10 WPM in Bengali (Advt 12/2024) and must be qualified before merit.',
    whatDiffers: [
      'Advt 12/2024 asks for typing on computer at 20 WPM in English or 10 WPM in Bengali. The speed bar is low, so accuracy and ease with a computer matter more than raw speed.',
      'Final merit is on Part-I and Part-II marks, provided the candidate is found qualified in the computer operation and typing test. The typing test comes only after both papers.',
      'The advertisement does not state the duration, how mistakes are counted or the Backspace rule. The 10-minute timer here is a practice setting; check the instructions WBPSC issues.'
    ],
    uniqueFaqs: [
      { tag: 'SPEED', q: 'What typing speed does WBPSC Clerkship need?', a: '20 words per minute in English or 10 in Bengali, typed on computer, per Advt 12/2024. The same test also judges elementary knowledge of computer operation.' },
      { tag: 'DATE', q: 'When is the WBPSC Clerkship typing test?', a: 'Not announced. The application window is 6 to 26 October 2026, Part-I is tentatively in December 2026, and the typing test follows Part-I and Part-II.' }
    ]
  }
};

module.exports = { examUniqueCopy };
