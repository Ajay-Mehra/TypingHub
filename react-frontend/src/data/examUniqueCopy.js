/**
 * Distinct exam-page copy. Frontend exam data and backend crawler HTML
 * both read this file so crawlers see the same unique writing without JS.
 * Facts follow existing exam data / recent notifications. Do not invent
 * official rules or board affiliation.
 */
const examUniqueCopy = {
  'ssc-cgl-test': {
    "heading": "SSC CGL DEST",
    "pageTitle": "SSC CGL DEST Typing Test 2026 — Free 2000 Keys Practice | TypingHub",
    "description": "Practise SSC CGL DEST with English passages of about 2,000 characters, a 15-minute timer, coloured difficulty levels, completion tracking and detailed practice error reports.",
    "whatDiffers": [
      "DEST is a longer data-entry task than CHSL LDC/JSA typing: the cited CGL notice specifies about 2000 key depressions over 15 minutes.",
      "DEST is qualifying and applies to all CGL posts under the cited notice, with specific exemption conditions. Higher standards apply to some posts.",
      "Treat the tool’s pass indicator and weighted errors as practice feedback. Use the applicable SSC evaluation and cutoff documents for your actual recruitment."
    ],
    "uniqueFaqs": []
  },
  'ssc-chsl-test': {
    "heading": "SSC CHSL Typing Test",
    "pageTitle": "SSC CHSL Typing Test 2026 — Free 10-Min Mock Test (35 WPM English & 30 WPM Hindi) | TypingHub",
    "description": "Free SSC CHSL LDC/JSA typing practice: 10 minutes, 35 WPM English or 30 WPM Hindi in Unicode. Choose Easy, Medium or Hard passages and review practice speed, accuracy and mistakes.",
    "whatDiffers": [
      "LDC/JSA and DEO have different patterns: the cited CHSL 2026 notice gives LDC/JSA a 10-minute typing task and DEO a 15-minute skill test.",
      "From CHSL 2026, Hindi-medium LDC/JSA candidates must type in Mangal font only; using any other font means non-qualification (notice para 13.9.13.7(viii)). TypingHub’s Hindi output is Unicode, which is what a Mangal console records.",
      "The typing test is Session-II of Tier-II, held on the same day as the Tier-II written sections after a re-registration break. DEO posts need 8,000 or 15,000 KDPH, so choose the post-specific pattern instead of the LDC/JSA threshold."
    ],
    "uniqueFaqs": [
      { tag: "HINDI", q: "Can I practise the SSC CHSL Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu of this test. It sets the 30 WPM Hindi target, opens on Remington GAIL (the Kruti Dev keys) and lists Hindi passages. Keep your keyboard on English; the test types the Hindi letters for the layout you pick. The SSC CHSL 2026 notice accepts Mangal font only; this test types Unicode text, which is what a Mangal console records." },
      { tag: "SCHEDULE", q: "When is the CHSL 2026 typing test?", a: "It is held as Session-II of Tier-II, on the same day as the Tier-II written sections. SSC's Important Notice of 01.10.2026 (F. No. HQ-EC033/7/2025-EC) schedules CHSL 2026 Tier-I from 30 November to 31 December 2026; as of October 2026 the Tier-II date, and so the typing test date, is still to be notified." },
      { tag: "PwBD", q: "How much time do scribe-eligible candidates get?", a: "15 minutes for the LDC/JSA typing test instead of 10, and 20 minutes for the DEO skill test instead of 15. Candidates certified as unable to type may be exempted from the LDC/JSA test, but no DEO candidate is exempted (CHSL 2026 notice, para 13.9.13.6–7)." },
      { tag: "QUALIFYING", q: "Is the CHSL typing test scored or only qualifying?", a: "Qualifying. SSC evaluates it under its published evaluation guidelines and calculates errors to two decimal places (CHSL 2026 notice, para 13.9.13.2–4)." },
    ]
  },
  'rrb-ntpc-test': {
    heading: 'RRB NTPC Typing Test',
    pageTitle: 'RRB NTPC Typing Test 2026 — Free 10-Min CBTST Mock (Backspace Locked) | TypingHub',
    description: 'Free RRB NTPC CBTST-style practice for applicable CENs: 10 minutes, 30 WPM English / 25 WPM Hindi, no-Backspace practice and Easy-to-Hard passages. Read the 2026 notification update.',
    whatDiffers: [
      'Earlier CBTST notices prohibit editing tools. This practice locks Backspace and Delete and allows retyping after completing the passage; use the instructions for your own CEN.',
      'Hindi practice here uses Kruti Dev or Mangal fonts; confirm the keyboard layout in your CEN. Speed is 30 WPM English or 25 WPM Hindi over 10 minutes for clerk-typist posts.',
      'The test is qualifying for typist posts: Junior Accounts Assistant cum Typist and Senior Clerk cum Typist (graduate, CEN 05/2024), and Accounts Clerk cum Typist and Junior Clerk cum Typist (undergraduate, CEN 06/2024). Net speed after locked keys matters more than pretty formatting.'
    ],
    uniqueFaqs: [
      { tag: "HINDI", q: "Can I practise the RRB NTPC Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu of this test. It sets the 25 WPM Hindi target, opens on Remington GAIL (the Kruti Dev keys) and lists Hindi passages. Keep your keyboard on English; the test types the Hindi letters for the layout you pick. RRB notices name Kruti Dev or Mangal; the Remington layout here uses the Kruti Dev keys." },
      { tag: 'BACKSPACE', q: 'Can I correct a typo in RRB NTPC CBTST?', a: 'In the live railway skill test Backspace is disabled. Train without editing keys, not only on SSC-style engines that allow delete.' },
      { tag: 'HINDI', q: 'Which Hindi keyboard does NTPC use?', a: 'Kruti Dev or Mangal fonts are commonly listed. The keyboard layout is set by the notice for your CBTST cycle, so check it before practising.' },
      { tag: '2026 CEN UPDATE', q: 'Does every RRB NTPC 2026 notification require CBTST?', a: 'No. Railway Board RBE 82/2026, dated 7 October 2026, removes the pre-joining qualifying typing test for the specified NTPC typist posts under CENs notified in 2026. This does not retroactively cancel CBTST in every earlier recruitment whose test happens during 2026. Check your CEN before enrolling in CBTST preparation.' }
    ]
  },
  'junior-assistant-test': {
    heading: 'Junior Assistant Typing Test',
    pageTitle: 'Junior Assistant Typing Test 2026 — 30 WPM English & 25 WPM Hindi Practice | TypingHub',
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
    pageTitle: 'Superintendent Typing Test 2026 — 35 WPM English & 30 WPM Hindi Practice | TypingHub',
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
  'up-police-test': {
    "heading": "UP Police Typing Test",
    "pageTitle": "UP Police ASI Clerk & Accounts Typing Practice — Hindi & English | TypingHub",
    "description": "Independent UP Police typing practice with timed English and Hindi preparation guidance. Check the exact post and recruitment notice before choosing a target.",
    "whatDiffers": [
      "Computer Operator and ASI recruitment instructions are not interchangeable. Confirm the exact post before choosing a language, layout and duration.",
      "The UPPRPB procedure dated 23 January 2026 for recruitment 2023 specifies 15-minute ASI Clerk/SI Confidential sessions: 500 English words and 400 Hindi words. ASI Accounts instead has a 250-word Hindi task at 15 WPM.",
      "Its 85% word accuracy uses all words in the given passage as the denominator, including untyped words. The practice report uses diagnostic correct words; character accuracy is separate feedback."
    ],
    "uniqueFaqs": [
      { tag: "HINDI", q: "Can I practise the UP Police Hindi typing test here?", a: "Yes. Clerk/SI Confidential practice offers English 30 or Hindi 25 WPM. Open the passage library and select ASI Accounts for Hindi-only 15 WPM practice. Both Hindi choices use Inscript, following the dated January 2026 procedure. Shorthand is separate." },
    ]
  },
  'bihar-police-test': {
    heading: 'Bihar Police Typing Test',
    pageTitle: 'Bihar Police Typing Test 2026 — Free Steno & DEO Mock (30 WPM) | TypingHub',
    description: 'Bihar Police typing practice for BPSSC/CSBC typist and clerk posts: 10-minute English and Hindi sessions in Mangal or Kruti Dev. Check your advertisement for the official speed.',
    whatDiffers: [
      'Bihar Police practice here runs 10-minute English and Hindi sessions. BPSSC and CSBC advertisements set their own speed and accuracy, so take the official figure from your notice.',
      'Hindi practice can use Mangal or Kruti Dev fonts. Which layout the hall uses is a notice detail, so confirm it before you train one keyboard for weeks.',
      'BPSSC Steno ASI Advt 01/2024 required 300 words in 10 minutes in each language, with at most 5% mistakes in Hindi and 10% in English. Hindi shorthand, transcription and computer knowledge were separate parts.'
    ],
    uniqueFaqs: [
      { tag: "HINDI", q: "Can I practise the Bihar Police Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu of this test. It sets the 30 WPM Hindi target, opens on Remington GAIL (the Kruti Dev keys) and lists Hindi passages. Keep your keyboard on English; the test types the Hindi letters for the layout you pick. Confirm the Hindi font and layout in your BPSSC notice." },
      { tag: 'SPEED', q: 'What is the Bihar Police typing speed?', a: 'It depends on the post and the advertisement. TypingHub uses 30 WPM as a practice target for both languages; the BPSSC or CSBC notice gives the official requirement.' },
      { tag: 'VS UP POLICE', q: 'Is this the same as UP Police typing?', a: 'No. They are separate boards with separate notices. A historical UPPRPB Computer Operator document described 15-minute sessions, but check the current notice for either force.' }
    ]
  },
  'aiims-crc-test': {
    heading: 'AIIMS CRE Test',
    pageTitle: 'AIIMS CRE-5 Typing Practice — Clerical & DEO Grade A | TypingHub',
    description: 'AIIMS CRE-5 typing practice: 15-minute JAA/LDC/UDC and English-only DEO Grade A targets, Backspace allowed, Mangal/Inscript Hindi and diagnostic error deductions.',
    whatDiffers: [
      'CRE-5 Group 3 uses 15-minute typing: clerical posts require 35 WPM English or 30 WPM Hindi; DEO Grade A specifies 2,000 key depressions per 15 minutes in English only.',
      'Annexure V permits Backspace and applies 50 strokes per full mistake, without a free allowance. Our diagnostic alignment remains a practice approximation of official error counting.',
      'Choose Practice post inside the passage library. The separate essay/letter paper and shorthand posts are outside this typing component. Reading passages are practice references, not authenticated AIIMS papers.'
    ],
    uniqueFaqs: [
      { tag: "HINDI", q: "Can I practise the AIIMS CRE Hindi typing test here?", a: "Yes, in the clerical practice choice. Select Hindi for the 30 WPM target using Inscript, following CRE-5 Annexure V. DEO Grade A is English-only. Keep the physical keyboard in English when using the built-in Hindi layout." },
      { tag: 'VOCAB', q: 'What kind of passage should I expect?', a: 'The source notice does not prescribe medical-only vocabulary. This bank includes general reading and office practice; no patient data or fabricated medical record is needed to create a difficult passage.' },
      { tag: 'SPEED', q: 'What speed does AIIMS CRE use?', a: 'CRE-5 Group 3 specifies 35 WPM English or 30 WPM Hindi for clerical posts in 15 minutes. DEO Grade A specifies 2,000 key depressions in 15 minutes, in English only.' }
    ]
  },
  'allahabad-high-court-test': {
    "heading": "Allahabad High Court Test",
    "pageTitle": "Allahabad High Court Typing Test 2026 — Free 25 WPM RO/ARO & Clerk Mock | TypingHub",
    "description": "Allahabad High Court typing practice: separate RO/ARO 2021 English 20-minute and District Clerk 2024–25 English/Hindi 10-minute choices, with diagnostic reports.",
    "whatDiffers": [
      "The default RO/ARO/Computer Assistant choice follows the dated 2021 reference: English only, 500 words and 20 minutes. Inside the passage library, the separate District Clerk 2024–25 choice sets 10 minutes with English 30 WPM or Hindi 25 WPM.",
      "Legal passages need careful handling of names, dates, references and punctuation. Review skipped text as well as speed after each session.",
      "TypingHub provides practice analytics, not an official score out of 50. Do not convert its character errors into a claimed 0.1-mark court penalty."
    ],
    "uniqueFaqs": [
      { tag: "HINDI", q: "Can I practise the Allahabad High Court Hindi typing test here?", a: "Open the passage library and choose District Clerk 2024–25, then select Hindi. That choice uses 10 minutes, a 25 WPM Hindi target and Inscript, following the Mangal/Inscript requirement in the 2024 advertisement. The default RO/ARO 2021 choice is English-only." },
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
      },
      { tag: "2026 STATUS", q: "Has the KVS / NVS JSA Tier-II result been declared?", a: "Yes. As of October 2026, CBSE has published the Tier-II results for Recruitment 01/2025 in phases from mid-August 2026, and the result for Primary Teacher and Junior Secretariat Assistant posts was released on 14 September 2026. No JSA skill test schedule had been published by mid-October 2026, so watch cbse.gov.in, kvsangathan.nic.in and navodaya.gov.in." }
    ]
  },
  'delhi-police-hcm-test': {
    heading: 'Delhi Police HCM Test',
    pageTitle: 'KVS & NVS JSA Typing Test 2026 — Free 35 WPM LDC & JSA Mock | TypingHub',
    description: 'Delhi Police Head Constable (Ministerial) typing under the HCM 2025 notice: 10 minutes, minimum 30 WPM English or 25 WPM Hindi, scored up to 25 marks.',
    whatDiffers: [
      'HCM typing carries up to 25 marks under the HCM 2025 notice. SSC conducts the computer-based exam, while Delhi Police conducts the typing and computer formatting tests. Faster clean speed can raise the ministerial rank; SSC DEST never does that.',
      'The official example subtracts 10 mistakes from 40 WPM to give 30 WPM. This page uses that speed deduction with platform weighted diagnostic errors; it does not award official marks. The 400-word English and 350-word Hindi figures are passage lengths, not words you must finish.',
      'Minimum speed is 30 WPM English or 25 WPM Hindi in 10 minutes, below the 35 WPM English bar used for CHSL LDC/JSA. Below the minimum the notice says the candidate is disqualified, not just unmarked.'
    ],
    uniqueFaqs: [
      { tag: "HINDI", q: "Can I practise the Delhi Police HCM Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu of this test. It sets the 25 WPM Hindi target, defaults to Remington GAIL; select the layout in your recruitment instructions and lists Hindi passages. Keep your keyboard on English; the test types the Hindi letters for the layout you pick. In this exam Hindi speed is scored out of 25 marks, so practise above the 25 WPM minimum." },
      { tag: 'MARKS', q: 'Does HCM typing add marks?', a: 'Yes. The HCM 2025 notice scores the typing test, conducted by Delhi Police, up to 25 marks using its speed bands. The notice’s example is 40 WPM minus 10 mistakes = 30 WPM; this practice report is not an official marks calculator.' },
      { tag: 'PASSAGE', q: 'Do I have to type all 400 words?', a: 'No. About 400 words (English) or 350 words (Hindi) is the passage length. The requirement is a minimum of 30 or 25 WPM over 10 minutes.' },
      { tag: 'MISTAKES', q: 'What counts as a mistake in the Delhi Police HCM typing test?', a: 'The HCM 2025 notice lists omission, substitution, added punctuation, a wrong capital or small letter, a gap inside a word, extra gaps between words and not making paragraphs. The notice’s speed example subtracts the counted mistakes from WPM. The platform uses shared full/half diagnostic estimates and does not reproduce that official error count.' },
      { tag: 'DATE', q: 'When is the Delhi Police HCM 2025 typing test?', a: 'Delhi Police conducts the typing stage after PE&MT. Check the latest recruitment notice and admit card on delhipolice.gov.in; an older schedule is not confirmation of your current test date.' },
      { tag: 'VACANCIES', q: 'How many posts are there in HCM 2025?', a: '509: 341 for men (including 46 for ex-servicemen) and 168 for women, according to the HCM 2025 notice.' }
    ]
  },
  'epfo-ssa-test': {
    heading: 'EPFO SSA Test',
    pageTitle: 'EPFO SSA Typing Test 2026 — Free 35 WPM English & 30 WPM Hindi Mock | TypingHub',
    description: 'EPFO Social Security Assistant typing practice. The 2023 recruitment required 35 WPM English or 30 WPM Hindi (10,500 / 9,000 KDPH) as a qualifying skill test.',
    whatDiffers: [
      'EPFO direct SSA recruitment 2023 required 35 WPM English or 30 WPM Hindi (10,500 / 9,000 KDPH). Its archived official skill-test instructions specify ten minutes, or fifteen for PwBD candidates eligible for a scribe.',
      'Those instructions specify Hindi Mangal with Inscript, allow correction throughout the sitting and permit Backspace while the timer runs. This page defaults to Inscript for its own Hindi bank; no committed-word lock is imposed.',
      'The specified official mistakes are full errors and speed is correct five-stroke words divided by ten. The general practice aligner and 95% character-accuracy target do not reproduce that official result. The 2023 test was qualifying; departmental/probation and later-cycle rules must be checked separately.'
    ],
    uniqueFaqs: [
      { tag: 'HINDI', q: 'Can I practise the EPFO SSA Hindi typing test here?', a: 'Yes. Choose Hindi to use this page’s own Hindi passages and 30 WPM practice target. Inscript is the default, matching the archived 2023 Mangal/Inscript instruction; output is Unicode. Keep the system keyboard on English when using emulation. Later-cycle layout rules must be checked again.' },
      { tag: 'SPEED', q: 'What speed did EPFO SSA require?', a: 'The 2023 recruitment required 35 WPM English (10,500 KDPH) or 30 WPM Hindi (9,000 KDPH), and the test was qualifying. Confirm the latest EPFO notice.' },
      { tag: 'VS CHSL', q: 'Is this the same as SSC CHSL typing?', a: 'Speeds look similar (35/30 WPM), but EPFO is an NTA SSA paper, not CHSL Tier-II Section-IV, and it has no separate 15-minute DEO slot.' }
    ]
  },
  'rsmssb-ldc-test': {
    "heading": "RSMSSB LDC Test",
    "pageTitle": "RSMSSB LDC Typing Test 2026 — Free Hindi (Kruti Dev) & English Speed Mock | TypingHub",
    "description": "RSSB Clerk Grade-II / Junior Assistant typing practice in Hindi and English. The 2026 Phase-II instructions set four 10-minute papers worth 25 marks each.",
    "whatDiffers": [
      "RSSB scores words, not WPM: each correct word earns 0.05 marks in English (500-word passage) and 0.0625 in Hindi (400 words), and each 10-minute paper needs 9 of 25 marks, about 180 correct English or 144 correct Hindi words.",
      "Hindi is typed in DevLys 010 on the standard typewriter keyboard, the font is locked, and Backspace stops working once you press Space or Enter for the next word.",
      "Half of Phase-II is not typing: two 10-minute efficiency papers in MS Word 2013 and MS Excel 2013 (15 questions per language). RSSB recruitment is separate from the Rajasthan High Court’s."
    ],
    "uniqueFaqs": [
      { tag: "HINDI", q: "Can I practise the RSMSSB LDC Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu. This tool provides Unicode Hindi on a Kruti Dev-based typewriter practice layout with a 25 WPM feedback target. RSSB prescribes DevLys 010 and warns that some keys may differ from its illustrative chart. Check the board’s official mock for the exact layout; this tool does not reproduce the licensed DevLys font." },
      { tag: "SPEED", q: "What typing speed do I need for RSSB LDC?", a: "The RSSB 2026 Phase-II instructions score correct words rather than set a WPM bar. Each correct word earns 0.05 marks in English or 0.0625 in Hindi, and each paper needs at least 9 of 25 marks: 180 correct English words or 144 correct Hindi words in 10 minutes before applicable relaxation. SC/ST candidates get up to 5% relaxation in the minimum." },
      { tag: "BACKSPACE", q: "Can I use Backspace in the RSSB typing test?", a: "In the speed test, correct only the current word before pressing Space or Enter. This practice screen applies that word lock. The separate efficiency test allows Backspace and Ctrl+Z under the RSSB 2026 instructions." },
      { tag: "DATE", q: "When is the RSSB LDC 2026 typing test?", a: "RSSB’s Phase-II instructions dated 22 October 2026 schedule tests for 21–24, 26, 28 and 29 December 2026. Check the board’s notice and your admit card for your assigned date." },
    ]
  },
  'upsssc-junior-assistant-test': {
    heading: 'UPSSSC Junior Assistant Test',
    pageTitle: 'UPSSSC Junior Assistant Typing Test — Hindi & English Practice | TypingHub',
    description: 'Free UPSSSC Junior Assistant typing practice: separate 5-minute English and Hindi drills, 30/25 WPM targets and historical first-five-mistakes deductions.',
    whatDiffers: [
      'December 2024 candidate instructions specified English 30 WPM and Hindi 25 WPM, five minutes for each language. Current recruitment instructions take precedence.',
      'The historical allowance is the first five mistakes, not five percent. This practice preset deducts five words per excess weighted diagnostic mistake.',
      'Hindi starts on Inscript with Kruti Dev also selectable. Independent language drills and configurable editing do not reproduce a combined official examination.'
    ],
    uniqueFaqs: [
      { tag: 'HINDI', q: 'Which Hindi layout can I practise?', a: 'Select Hindi, then Inscript or Kruti Dev. The December 2024 instructions named Mangal Inscript and Kruti Dev 010. This screen produces Unicode Hindi; check the layout allowed by your own recruitment notice.' },
      { tag: 'SCORING', q: 'Is the error allowance five percent?', a: 'No. The historical instruction sheet allows the first five mistakes, then deducts five words per excess mistake. This report applies that fixed allowance to weighted practice diagnostics and requires the full timed window.' },
      { tag: 'NOTICE', q: 'Where do I check my typing date and current rules?', a: 'Use upsssc.gov.in and the admit card for your advertisement. Earlier candidate instructions establish a historical practice pattern, not the date or final rules for a later recruitment.' }
    ]
  },
  'mp-cpct-test': {
    heading: 'MP CPCT Typing Test',
    pageTitle: 'MP CPCT Typing Test 2026 [TCS Pattern] — Free 15-Min Hindi & English Mock (30 WPM) | TypingHub',
    description: 'Free MP CPCT typing test practice 2026: 15-minute English (30 WPM) and Hindi (20 WPM in Remington GAIL & Inscript). Instant NWPM score, net speed & error report.',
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
  'cpct-hindi-typing-test': {
    heading: 'MP CPCT Hindi Typing Test',
    pageTitle: 'MP CPCT Hindi Typing Test 15 Minutes [Remington GAIL] — Free Mock (20 WPM) | TypingHub',
    description: 'Free MP CPCT Hindi typing test 15-minute practice: Remington GAIL & Inscript layout, 20 WPM qualifying speed, exact MAP_IT TCS exam pattern, instant NWPM score & error report.',
    whatDiffers: [
      'This URL opens straight into the 15-minute MP CPCT Hindi test in Unicode on Remington GAIL, with Inscript selectable in the Layout menu, rather than starting on English.',
      'CPCT requires 20 net WPM over 15 full minutes in Hindi; words typed wrongly earn no credit under the net speed formula without a separate 5% error waiver.',
      'Official CPCT Hindi passages cover general, cultural, scientific and office prose, and Backspace editing remains unlocked throughout the 15-minute timer.'
    ],
    uniqueFaqs: [
      { tag: 'HINDI LAYOUT', q: 'How does MP CPCT Hindi typing work on Remington GAIL vs Inscript?', a: 'MAP_IT CPCT conducts Hindi typing in Unicode and lets applicants attempt on either Remington GAIL (the Kruti Dev key arrangement) or Inscript. Keep your computer keyboard on English here and select your chosen layout in the toolbar.' },
      { tag: '15 MIN SPEED', q: 'How much net speed is needed to pass CPCT Hindi typing?', a: 'You need at least 20 net WPM in the 15-minute Hindi typing test (about 300 net words). Typing toward 28–30 WPM in practice gives a safe buffer on exam day.' },
      { tag: 'SCORING', q: 'Are English and Hindi scored separately in MP CPCT?', a: 'Yes. Qualification is recorded per skill on the 7-year valid CPCT scorecard—Computer MCQ, English Typing (30 NWPM) and Hindi Typing (20 NWPM) are graded independently.' }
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
    pageTitle: 'District Court Legal Typing Test 2026 — Free 30 WPM Clerk Practice | TypingHub',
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
    pageTitle: 'Supreme Court JCA Typing Test 2026 — 35 WPM / 10-Min Mock (3% Mistake Rule) | TypingHub',
    description: 'Supreme Court JCA typing under notice F.6/2026-SC(RC) of 30 Sep 2026: English on computer, 35 WPM in 10 minutes, 50 marks (25 to qualify), 3% mistakes.',
    whatDiffers: [
      'Notice F.6/2026-SC(RC) of 30 September 2026 sets a Typing Speed Test on computer in English: 10 minutes at a minimum of 35 WPM, with mistakes allowed up to 3% of the total words typed.',
      'The typing test now carries 50 marks, with 25 as the minimum qualifying marks. The February 2025 notice did not state typing marks, so use the 2026 scheme for this cycle.',
      'High Court and district court Junior Court Assistant posts follow each court’s own advertisement. This page follows the SCI notice, so check your court’s rules before using its numbers.'
    ],
    uniqueFaqs: [
      { tag: 'STANDARD', q: 'What is the Supreme Court JCA typing standard?', a: 'The 30 September 2026 notice lists a 10-minute English typing test on computer at a minimum of 35 WPM, for 50 marks with 25 to qualify, and mistakes allowed up to 3% of the total words typed.' },
      { tag: 'VS HIGH COURT JCA', q: 'Is a High Court Junior Court Assistant test the same as SCI JCA?', a: 'Not always. Each High Court sets its own speed, time and mistake rule. Use this page for SCI, and the Delhi, Allahabad or other High Court page on TypingHub for that court.' },
      { tag: "2026 STATUS", q: "When is the Supreme Court JCA 2026 exam?", a: "As of October 2026, notice F.6/2026-SC(RC) of 30 September 2026 lists 250 tentative JCA posts, with online applications from 7 October to 28 October 2026 (11:55 PM). The objective test is tentatively set for 20 November 2026, and the typing test date has not been announced; check sci.gov.in." }
    ]
  },
  'delhi-high-court-test': {
    heading: 'Delhi High Court SPA & JJA Typing Test',
    pageTitle: 'Delhi High Court Typing Test 2026 — 35 / 40 WPM JJA, SPA & PA Practice | TypingHub',
    description: 'Delhi High Court 2026 notices use a qualifying 10-minute English typing test: 40 WPM for SPA/PA and 35 WPM for Junior Judicial Assistant or Restorer, with 3% mistakes allowed.',
    whatDiffers: [
      'The 2026 Delhi High Court notices make the 10-minute English typing test qualifying. SPA and PA need 40 WPM; Junior Judicial Assistant and Restorer need 35 WPM. Speed is counted as characters with space for SPA/PA as well as JJA.',
      'Mistakes are allowed up to 3%, in the same band as the SCI JCA notice. Speed alone does not pass if the error count runs over.',
      'The paper is a Delhi High Court legal-assistant test, not PSSSB Punjabi clerk and not AHC’s 20-minute RO sheet.'
    ],
    uniqueFaqs: [
      { tag: 'SPA SPEED', q: 'What speed does Delhi High Court SPA need?', a: 'The 2026 notices use 40 WPM English in 10 minutes for SPA/PA and 35 WPM for JJA and Restorer. The typing test is qualifying.' },
      { tag: 'ERRORS', q: 'How tight is the error limit?', a: '3% mistakes under the 2026 notices, similar to the Supreme Court JCA rule.' },
      { tag: "2026 STATUS", q: "Is a Delhi High Court SPA/PA recruitment open in 2026?", a: "The SPA and PA Examination 2026 (117 SPA and 33 PA posts) took online applications from 15 September to 5 October 2026, with a correction window on 12 to 14 October 2026. The 30 October 2026 PA notice schedules Stage-I English typing for 27 November 2026, with admit cards from 24 November. The separate SPA city/admit-card notice activated its admit-card link from 11 November. Read the instructions for your own post; the PA schedule does not establish JJA or SPA dates." }
    ]
  },
  'patna-high-court-test': {
    "heading": "Patna High Court Test",
    "pageTitle": "Patna High Court Computer Operator Typing in Hindi & English — Free Practice | TypingHub",
    "description": "Patna High Court typing practice with a post-specific reference to the Computer Operator-cum-Typist 2026 scheme.",
    "whatDiffers": [
      "The COT 2026 notice lists 400 English words at 40 WPM and 300 Hindi words at 30 WPM, with 10 minutes per language.",
      "The COT 2026 minimum accuracy is 90% English and 85% Hindi. This tool uses those thresholds for practice feedback, without claiming the official marks calculation.",
      "This COT scheme does not establish the rules for Assistant or Stenographer recruitment. Check the named post."
    ],
    "uniqueFaqs": [
      { tag: "HINDI", q: "Can I practise the Patna High Court Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu of this test. It sets the 30 WPM with 85% accuracy Hindi target, opens on the Remington GAIL practice layout and lists Hindi passages. Keep your keyboard on English; the test maps physical keys to Unicode Hindi. The PHC/02/2026 advertisement names Remington GAIL with the Mangal font." },
      {
        "tag": "SCOPE",
        "q": "Does the COT scheme apply to all Patna High Court posts?",
        "a": "No. It is the Computer Operator-cum-Typist 2026 scheme. Other posts require their own advertisements."
      },
      { tag: "2026 STATUS", q: "When was the Patna High Court COT 2026 typing test held?", a: "The High Court notice No. 40/R&A dated 14 July 2026 scheduled the Computer Based Written Test, with the MCQ paper and the English and Hindi typing tests, for 22 July 2026 at Patna and Muzaffarpur. As of October 2026, check patnahighcourt.gov.in for the result." }
    ]
  },
  'rajasthan-high-court-test': {
    "heading": "Rajasthan High Court Test",
    "pageTitle": "Rajasthan High Court LDC Typing Test in Hindi & English — Free RHC Practice | TypingHub",
    "description": "Rajasthan High Court typing practice on legal text with a 5-minute practice timer. Check the post-specific typing and efficiency scheme.",
    "whatDiffers": [
      "The 2022 joint JJA, JA and Clerk Grade-II recruitment used separate five-minute Hindi and English speed sessions at 8,000 key depressions per hour.",
      "The January 2026 follow-up for that cycle allowed retyping the passage if time remained and limited Backspace to the current word.",
      "Practise the separate 10-minute word-processing efficiency paper in addition to typing speed."
    ],
    "uniqueFaqs": [
      { tag: "HINDI", q: "Can I practise the Rajasthan High Court Hindi typing test here?", a: "Choose Hindi to open the Kruti Dev 010 practice layout. Keep the system keyboard on English while TypingHub maps those keys to Unicode Hindi. The court’s 2022 joint recruitment specified the Kruti Dev 010 font for its Hindi speed test." },
    ]
  },
  'punjab-haryana-high-court-test': {
    heading: 'Punjab & Haryana High Court Test',
    pageTitle: 'Punjab & Haryana High Court Clerk Typing Test 2026 — Free 30 WPM Practice | TypingHub',
    description: 'SSSC subordinate-court Clerk typing practice in English at 30 net WPM over 10 minutes. The 2026 Punjab Clerk advertisement has a separate spreadsheet test.',
    whatDiffers: [
      'Punjab Clerk advertisement 37C/SSSC/PB/2026 sets a 10-minute English test at 30 net WPM. The score is (words typed − mistakes) / 10. A historical Haryana Clerk notice described a 600–700 word paper passage.',
      'PSSSB state clerk is reported to need Punjabi 30 WPM on Raavi as well. Practising only this High Court page leaves that keyboard untested.',
      'Practise it as a qualifying English sheet, then confirm the notice. It is not Delhi HC’s 40 WPM SPA/PA bar or the Supreme Court JCA pattern.'
    ],
    uniqueFaqs: [
      { tag: 'LANGUAGE', q: 'Which language is used in the SSSC Clerk typing test?', a: 'The 2026 Punjab Clerk computer proficiency test specifies English typing at 30 net WPM.' },
      { tag: 'ERRORS', q: 'How are mistakes counted?', a: 'The 2026 Punjab Clerk criteria deduct mistakes from words typed and divide by 10 minutes. The typing sheet is evaluated after a candidate earns at least 4 of 10 marks in the separate spreadsheet test.' }
    ]
  },
  'mp-high-court-test': {
    "heading": "MP High Court (MPHC) Assistant Grade-III Hindi Typing Test",
    "pageTitle": "MP High Court (MPHC) Assistant Grade-III Hindi Typing Test 2026 | TypingHub",
    "description": "MP High Court Assistant Grade-III typing practice. The 2026 advertisement sets a 10-minute Hindi typing skill test of about 350 words for 50 marks.",
    "whatDiffers": [
      "The Assistant Grade-III 2026 advertisement (No. 614/Exam/2026, district courts) sets a Hindi-only skill test of about 350 words in 10 minutes for 50 marks, on computer in Remington Gail. Merit is based on this test alone.",
      "It deducts 0.50 marks per omitted word or error and 0.10 per Backspace; Delete, arrow keys and mouse are disabled. The older JJA 2022 scheme (Hindi 300 + English 350 words, 40 marks each) is a different post.",
      "MP CPCT is a separate proficiency certificate; it replaces a court skill test only if the advertisement explicitly accepts it."
    ],
    "uniqueFaqs": [
      { tag: "HINDI", q: "Can I practise the MP High Court Hindi typing test here?", a: "Yes. This test opens directly in Hindi Remington GAIL with a 350-word reference and a 10-minute timer. Keep your physical keyboard on its English setting and the page maps the keys to Hindi. Use Backspace for corrections." },
      {
        "tag": "REFERENCE",
        "q": "Is the JJA 2022 pattern the AG-III pattern?",
        "a": "No. AG-III 2026 is a Hindi-only 50-mark skill test. JJA 2022 tested Hindi and English separately. Use the notice for your post."
      },
      { tag: "2026 STATUS", q: "Where is the MP High Court AG-III typing test date published?", a: "Check the Madhya Pradesh High Court examination cell for the skill-test schedule and admit-card instructions under Advertisement No. 614/Exam/2026. The preliminary exam notice is separate." }
    ]
  },
  'bombay-high-court-test': {
    "heading": "Bombay High Court Test",
    "pageTitle": "Bombay High Court Clerk Typing Test — Free Legal Practice | TypingHub",
    "description": "Bombay High Court Clerk typing practice on legal text. The Clerk typing test is in English on computer only: a 400-word passage in 10 minutes, 20 marks, minimum 10.",
    "whatDiffers": [
      "The Clerk typing test is in English on computer only: a 400-word passage in 10 minutes, so finishing it means typing at 40 WPM, the same speed your eligibility certificate must show.",
      "Typing carries 20 marks with a minimum of 10 and sits between a 90-mark screening test and a 40-mark viva-voce; failing it ends candidature for Clerk.",
      "Marathi is tested in the screening paper (10 marks) and as a language requirement, not in the typing test. Stenographer and district-court posts publish their own skill rules."
    ],
    "uniqueFaqs": [
      { tag: "RE-TEST", q: "What happened to the 16 August 2026 Clerk typing test?", a: "The High Court issued a re-test notice for 16 and 17 November 2026. Refer to the High Court recruitment page for notices about your sitting." },
      { tag: "SPEED", q: "What speed do I need for the Bombay High Court Clerk typing test?", a: "The passage is 400 words in 10 minutes, and applicants must already hold a 40 w.p.m. English typing certificate (GCC, ITI or GCC-TBC). Practise at 40 WPM or above." },
      { tag: "MARKS", q: "Does the typing test add marks?", a: "Yes. It is 20 marks (minimum 10), counted with the screening test (90) and viva-voce (40) for the select list, under the Clerk advertisement dated 8 December 2025." }
    ]
  },
  // Pages added 9 Oct 2026. Facts come from docs/exam-research-2026-10-09
  // (official notices); where a notice is silent, the copy says so.
  'capf-hcm-test': {
    heading: 'CAPF HCM Typing Test',
    pageTitle: 'CAPF HCM Typing Test in Hindi & English — Free 35 WPM Practice | TypingHub',
    description: 'Free CAPF HC Ministerial typing practice: 10 minutes, 35 WPM English / 30 WPM Hindi, Easy-to-Hard passages and a 5% allowance training preset. Check your force notice.',
    whatDiffers: [
      'One rule set covers HC (Ministerial) in BSF, CRPF, ITBP, CISF and SSB and Havildar (Clerk) in Assam Rifles, because the 2024 recruitment is a single MHA notice with BSF as the nodal force. Older force-specific notices used different rules.',
      'Mistakes up to 5% of the words typed are allowed. For each mistake beyond that, 10 words are taken off the total typed, so a few extra errors cost far more than a slower pace.',
      'The speed is 35 WPM English (10,500 KDPH) or 30 WPM Hindi in Mangal, against 30 / 25 WPM for Delhi Police HCM. The test is qualifying; ranking comes from the CBT.'
    ],
    uniqueFaqs: [
      { tag: "HINDI", q: "Can I practise the CAPF HCM Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu of this test. It sets the 30 WPM Hindi target and lists Hindi passages. The practice default is Remington GAIL; select the layout required by your force and recruitment cycle. Keep your hardware keyboard on English when using a built-in layout. CRPF’s 2022 notice specified Mangal with Remington GAIL; that does not establish the layout for every CAPF cycle." },
      { tag: 'VS DELHI POLICE', q: 'Is CAPF HCM typing the same as Delhi Police HCM?', a: 'No. CAPF HC (Ministerial) needs 35 WPM English or 30 WPM Hindi and the test is qualifying. Delhi Police HCM needs 30 / 25 WPM and its typing test carries marks. Practise the one you applied for.' },
      { tag: 'DATE', q: 'When is the CAPF HCM typing test?', a: 'The skill test follows the recruitment stages specified in your force notice. Check the current BSF recruitment portal notice and admit card for its date; an older CBT schedule does not confirm the current skill-test date.' }
    ]
  },
  'dsssb-jja-test': {
    heading: 'DSSSB JJA Typing Test',
    pageTitle: 'DSSSB JJA Typing Test 2026 — Free 40 WPM Legal Practice Mock | TypingHub',
    description: 'Delhi District Courts Junior Judicial Assistant typing practice for DSSSB Advt 04/2026: English on computer at 40 WPM, a qualifying test, on legal passages.',
    whatDiffers: [
      'DSSSB Advt 04/2026 (Post Code 806/26) asks Junior Judicial Assistants for 40 WPM on computer, in English only. That is higher than Delhi High Court JJA (35 WPM) and the 30 WPM practice target on the generic District Court page.',
      'The typing test is qualifying. Final merit comes from the Tier-II descriptive test and the interview, so extra speed does not add marks.',
      'Advt 04/2026 does not state the test duration, how mistakes are counted or whether Backspace works. The previous cycle’s instructions (Post Code 802/24) gave 10 minutes, so this page uses a 10-minute timer; check the instructions DSSSB issues for 806/26.'
    ],
    uniqueFaqs: [
      { tag: 'SPEED', q: 'What typing speed does DSSSB JJA need?', a: 'Advt 04/2026 asks for at least 40 words per minute on computer, in English. The skill test is qualifying.' },
      { tag: 'DURATION', q: 'How long is the DSSSB JJA typing test?', a: 'Advt 04/2026 does not state it. The previous cycle’s instructions (Post Code 802/24) gave 10 minutes. Check the instructions published for Post Code 806/26 before the test.' },
      { tag: "2026 STATUS", q: "Can I still apply for DSSSB JJA under Post Code 806/26?", a: "Yes. As of October 2026, online applications for the 174 JJA posts under Post Code 806/26 run on dsssbonline.nic.in from 6 October to 4 November 2026. The written exam and typing test dates have not been announced yet." }
    ]
  },
  'dsssb-ldc-test': {
    heading: 'DSSSB LDC Typing Test',
    pageTitle: 'DSSSB LDC Typing Test 2026 — Free 35 WPM Hindi & English Practice | TypingHub',
    description: 'DSSSB LDC, Junior Assistant and Grade-IV typing practice: 35 WPM English or 30 WPM Hindi in 10 minutes, screen-to-screen on computer (Advt 05/2023).',
    whatDiffers: [
      'Post Code 802/23 sets 35 WPM English or 30 WPM Hindi. For the July 2026 sitting, language was selected through OARS in advance; no choice meant English and test-day changes were not permitted.',
      'The test runs on computer in screen-to-screen mode for 10 minutes (15 for eligible PwBD candidates). The advertisement uses written examination scores for merit and also requires the applicable skill test.',
      'The July 2026 general instructions allow KrutiDev/Mangal Hindi with Remington GAIL/Inscript. They do not establish a numeric error allowance or Backspace restriction. The general practice report and 93% character-accuracy target here are not an official result.'
    ],
    uniqueFaqs: [
      { tag: 'HINDI', q: 'Can I practise the DSSSB LDC Hindi typing test here?', a: 'Yes. Choose Hindi to use the page’s own bank and 30 WPM practice target. The default is Kruti Dev keys; Remington GAIL and Inscript remain selectable. The July 2026 instructions list KrutiDev/Mangal and Remington GAIL/Inscript options. Confirm the option provided for your sitting.' },
      { tag: 'SCREEN-TO-SCREEN', q: 'What does screen-to-screen mode mean?', a: 'The passage appears on the computer screen and you type it on the same computer, rather than copying from a printed sheet. DSSSB’s typing-test instructions use this mode.' },
      { tag: 'DATE', q: 'Where should I check the DSSSB 802/23 typing-test schedule?', a: 'The July 2026 notice scheduled the typing sitting from 27–31 July. Check subsequent official notices and your e-admit card for the applicable appointment. This practice page does not establish a new test date.' }
    ]
  },
  'hprca-clerk-test': {
    heading: 'HPRCA JOA (IT) & Clerk Typing Test',
    pageTitle: 'HPRCA JOA IT & Clerk Typing Test 2026 — Free 30 WPM Speed Practice | TypingHub',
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
    pageTitle: 'HP Court Clerk Typing Test 2026 — Free English 30 / Hindi 25 WPM Practice | TypingHub',
    description: 'HP District Judiciary Clerk typing practice: 30 WPM English and 25 WPM Hindi (Kruti Dev 10) are both required, 10 minutes each, only 10% mistakes allowed.',
    whatDiffers: [
      'The High Court of Himachal Pradesh requires both languages: 30 WPM in English and 25 WPM in Hindi on computer. Choose either language to practise here. The Hindi test uses Kruti Dev 10.',
      'Each typing test lasts 10 minutes and only 10% mistakes are permitted. The instructions do not say how mistakes are counted. The test is merely qualifying; merit comes from the written test.',
      'The High Court supplies the typing software and keyboards, and candidates may not bring their own. Practise on a standard full-size keyboard rather than a laptop keyboard.'
    ],
    uniqueFaqs: [
      { tag: "HINDI", q: "Can I practise the HP Court Clerk Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu for the 25 WPM target, the Kruti Dev 010 keyboard layout and Hindi passages. Keep your physical keyboard on English when using the site's Hindi layout." },
      { tag: 'HINDI', q: 'Do I need Hindi typing for HP court Clerk?', a: 'Yes. Advt DJ-ADVT./2026 (1) requires 30 WPM in English and 25 WPM in Hindi on computer, in Kruti Dev 10. Both tests must be qualified.' },
      { tag: 'ERRORS', q: 'How many mistakes are allowed?', a: 'The typing-test instructions allow up to 10% mistakes. This report estimates mistakes from the words you type.' }
    ]
  },
  'telangana-court-typist-test': {
    heading: 'Telangana Court Typist Test',
    pageTitle: 'Telangana Court Typist Test 2026 — Free 45 WPM English Practice | TypingHub',
    description: 'Telangana District Judiciary Typist and Copyist practice: a 10-minute English typing test on computer at 45 WPM for 100 marks, per Notification 3/2026.',
    whatDiffers: [
      'Notification 3/2026 sets a 10-minute English typing test on computer at 45 WPM for 100 marks. Selection also considers applicable experience weightage.',
      'Minimum qualifying marks are 40% for OC/EWS, 35% for BC and 30% for SC/ST/PH.',
      'The notification does not state how mistakes are counted, whether Backspace works or the passage length. Check the hall-ticket instructions; AP’s district courts, for comparison, disable Backspace.'
    ],
    uniqueFaqs: [
      { tag: 'MARKS', q: 'Is the Telangana court typing test qualifying or for marks?', a: 'For marks. Notification 3/2026 gives the English typing test 100 marks, and the minimum marks are 40% (OC/EWS), 35% (BC) and 30% (SC/ST/PH).' },
      { tag: 'NEXT CYCLE', q: 'When is the next Telangana Typist notification?', a: 'Not announced. Notifications came in January 2025 and January 2026, and the 2026 test was held on 10 April 2026. Watch the High Court recruitment page.' }
    ]
  },
  'ap-court-typist-test': {
    heading: 'AP Court Typist Test',
    pageTitle: 'AP Court Typist Test 2026 — Free No-Backspace Legal Mock | TypingHub',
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
    description: "Free CSIR JSA typing practice: 10 minutes, 35 WPM English / 30 WPM Hindi, Easy-to-Hard passages and a 5% allowance training preset. Check your lab's rules.",
    whatDiffers: [
      'CSIR follows SSC methodology. Words are key strokes divided by 5, and net speed is words per minute minus mistakes beyond the allowance: 5% for UR/OBC/SC/OH/VH and 7% for ST/HH/ESM candidates.',
      'CSIR’s worked example: 1,600 strokes is 320 words, or 32 WPM. With 19 mistakes, 16 are ignored and 3 count, so the net speed is 29 WPM, short of 35.',
      'Each lab runs its own test: NAL’s October 2025 notice allowed Backspace and used screen-to-screen typing; CDRI’s June 2025 notice prohibited Backspace and used paper-to-screen typing. This page uses a 5% allowance practice preset; it does not automatically apply the 7% category relaxation.'
    ],
    uniqueFaqs: [
      { tag: "HINDI", q: "Can I practise the CSIR JSA Hindi typing test here?", a: "Yes. Choose Hindi in the Language menu of this test. It sets the 30 WPM Hindi target, defaults to Remington GAIL and lists Hindi passages. Choose the layout specified in your laboratory notice; Remington GAIL and Kruti Dev are separate choices. Keep your hardware keyboard on English when using the built-in layout. NAL’s October 2025 instructions specified Mangal Remington GAIL; other lab notices can differ." },
      { tag: 'MISTAKES', q: 'What is a full and a half mistake in CSIR JSA typing?', a: 'CSIR-CMERI’s 2025 instructions count an omitted, substituted or added word as a full mistake, and spacing, spelling or capitalisation errors as half mistakes.' },
      { tag: 'BACKSPACE', q: 'Is Backspace allowed in the CSIR JSA typing test?', a: 'It depends on the lab. NAL’s October 2025 instructions allowed Backspace, while CDRI’s June 2025 instructions prohibited it. Match the Backspace and mode controls to your own laboratory notice before starting.' }
    ]
  },
  'emrs-jsa-test': {
    heading: 'EMRS JSA Typing Test',
    pageTitle: 'EMRS JSA Typing Test 2026 — Free 35 WPM English & 30 WPM Hindi Mock | TypingHub',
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
    pageTitle: 'WBPSC Clerkship Typing Test 2026 — Free 20 WPM Practice Mock | TypingHub',
    description: 'WBPSC Clerkship typing practice: the computer typing test needs 20 WPM in English or 10 WPM in Bengali (Advt 12/2024) and must be qualified before merit.',
    whatDiffers: [
      'Advt 12/2024 asks for typing on computer at 20 WPM in English or 10 WPM in Bengali. The speed bar is low, so accuracy and ease with a computer matter more than raw speed.',
      'Final merit is on Part-I and Part-II marks, provided the candidate is found qualified in the computer operation and typing test. The typing test comes only after both papers.',
      'The advertisement does not state the duration, how mistakes are counted or the Backspace rule. The 10-minute timer here is a practice setting; check the instructions WBPSC issues.'
    ],
    uniqueFaqs: [
      { tag: 'SPEED', q: 'What typing speed does WBPSC Clerkship need?', a: '20 words per minute in English or 10 in Bengali, typed on computer, per Advt 12/2024. The same test also judges elementary knowledge of computer operation.' },
      { tag: 'DATE', q: 'When is the WBPSC Clerkship typing test?', a: 'The typing test follows Parts I and II. Check the Commission’s examination notices for the separate typing schedule for Advt 12/2024.' }
    ]
  },
  'uksssc-junior-assistant-test': {
    heading: 'UKSSSC Junior Assistant Typing Test',
    pageTitle: 'UKSSSC Junior Assistant Typing Test 2026 — Free Hindi Kruti Dev Practice | TypingHub',
    description: 'UKSSSC Junior Assistant Hindi-focused practice with Kruti Dev 010 keys, a 10-minute default and Easy-to-Hard passages. Practice reports do not reproduce the official physical-key-depression score.',
    whatDiffers: [
      'The standing Hindi typing instructions specify a 10-minute Kruti Dev 010 test, a 4,000 KDPH minimum and a Qualified/Not Qualified result. Individual Advt 80 posts have their own language and technical qualifications; this page covers Hindi-focused practice.',
      'Errors up to 5% of all key depressions are ignored. Above that, 5 correct key depressions are cut for every wrong one, and a wrong Space also counts against you, so accuracy decides the result more than raw speed.',
      'This page uses Kruti Dev 010 keys with Unicode output and a 14 WPM/95% character-accuracy training target. Unicode characters and weighted word errors do not reproduce the official physical-key-depression score. The official 4 November 2026 notice postponed Advt 80’s proposed 15 November written exam; that notice does not supply a replacement date.'
    ],
    uniqueFaqs: [
      { tag: 'HINDI', q: 'Can I practise UKSSSC Junior Assistant Hindi typing here?', a: 'Yes. The page uses its own Hindi bank and opens on Kruti Dev 010 keys, with Unicode output. Keep your system keyboard on English when using emulation. The 14 WPM and 95% character-accuracy indicators are training targets, not proof of official qualification.' },
      { tag: "KDPH", q: "What is the UKSSSC typing speed in KDPH?", a: "The UKSSSC typing-test instructions set a minimum of 4,000 key depressions per hour in a 10-minute test. Errors up to 5% of key depressions are ignored; above that, 5 correct key depressions are cut for each wrong one." },
      { tag: 'DATE', q: 'Is the Advt 80 written exam still scheduled for 15 November 2026?', a: 'The Commission’s notice of 4 November 2026 postponed that proposed written-exam date. That notice does not give a replacement date. Check the latest official updates for the written and subsequent skill-test schedule.' },
    ]
  },
  'mp-police-asi-test': {
    heading: 'MP Police ASI Typing Test',
    pageTitle: 'MP Police ASI Typing Test 2026 — Free Hindi Practice (MPESB) | TypingHub',
    description: 'MP Police ASI (Ministerial) Hindi practice with a 30-minute default. Official Schedule Two sets two 600-word Hindi paragraphs; this page offers one sitting and practice metrics rather than official marks.',
    whatDiffers: [
      'Schedule Two on page 36 of the official MPESB 2026 rulebook sets two Hindi paragraphs of 600 words each, with 30 minutes per paragraph. The practical totals one hour and 100 marks, with a minimum of 30 marks.',
      'Page 9 includes CPCT with Hindi typing in ASI eligibility. Schedule Two also provides two one-minute familiarisation sessions and full/half Hindi error categories. The original written-exam schedule started from 3 November 2026; check later notices for the applicable dates.',
      'This Hindi-only bank provides one 30-minute practice sitting. The 20 five-character-WPM and 90% character-accuracy targets do not reproduce official marks. Remington GAIL is a practice default, not a confirmed font requirement; the separate Subedar shorthand practical is not covered.'
    ],
    uniqueFaqs: [
      { tag: 'HINDI', q: 'Can I practise the MP Police ASI Hindi typing test here?', a: 'Yes. Use the page’s own Hindi bank, a 30-minute default and the selectable practice layouts. Remington GAIL is the default; keep the system keyboard on English when using emulation. The WPM and accuracy targets are practice feedback.' },
      { tag: 'DATE', q: 'Where should I check the MP Police ASI practical schedule?', a: 'Check the latest official MPESB practical notice and your admit card. The reviewed rulebook’s original written-exam schedule started from 3 November 2026; it is not a practical-test appointment.' },
    ]
  },
  'bssc-inter-level-test': {
    heading: 'BSSC Inter Level Typing Test',
    pageTitle: 'BSSC Inter Level Typing Test — Free Hindi & English Practice | TypingHub',
    description: 'Free BSSC 2nd Inter Level Hindi and English typing practice with 10-minute sessions, Easy-to-Hard passages and training reports. Check the post-specific official skill-test instructions.',
    whatDiffers: [
      'The revised 02/23(A) advertisement lists technical qualifications by post and department. Some entries require Hindi typing; others explicitly require Hindi and English. Check the row for your intended post.',
      'The 13 February 2026 corrigendum, page 3, specifies Hindi 30 WPM and English 40 WPM for two named LDC entries. This does not establish a universal speed for every Inter Level post. The base advertisement’s page 17, Note B defers detailed typing/computer-check instructions.',
      'The 10-minute timer, selectable Hindi layouts and practice error report help with preparation. They do not replace the applicable BSSC skill-test notice. Stenographer and Sainik Kalyan recruitment instructions belong to separate advertisements.'
    ],
    uniqueFaqs: [
      { tag: 'HINDI', q: 'Can I practise BSSC Inter Level Hindi typing here?', a: 'Yes. Choose Hindi for a 30 WPM training target and Unicode output. Remington GAIL is the practice default; Inscript and other supported layouts are selectable. These options are not confirmation of the keyboard required by your BSSC post.' },
      { tag: 'KEYBOARD', q: 'Which font and keyboard does BSSC Inter Level require?', a: 'The reviewed revised advertisement defers detailed typing/computer-check instructions. Confirm the font, layout and correction keys in the notice for your post. A rule for BSSC Stenographer or Sainik Kalyan LDC must not be assumed to apply to Inter Level.' },
    ]
  },
  'agniveer-clerk-test': {
    heading: 'Agniveer Clerk Typing Test',
    pageTitle: 'Agniveer Clerk Typing Test 2026 — Free 30 WPM English Practice | TypingHub',
    description: 'Indian Army Agniveer Clerk / Store Keeper Technical typing practice: the notification asks for 30 WPM in English, tested during the online CEE.',
    whatDiffers: [
      'For Agniveer Clerk / Store Keeper Technical the typing test is held during the online Common Entrance Exam itself, not at the rally. The Army notification says 30 words per minute in English is desirable.',
      'Only candidates who qualify the typing test are called for Phase-II, the recruitment rally, so the typing test decides who goes on to the physical tests.',
      'Clerk / SKT candidates can choose only exam centres with typing-test facilities. The notification does not state the duration or error rule; the 10-minute timer here is a practice setting.'
    ],
    uniqueFaqs: [
      { tag: "PHASE-II", q: "What happens if I do not qualify the Agniveer Clerk typing test?", a: "The notification says only candidates who qualify the typing test will be called for Phase-II of recruitment, so you would not go on to the rally in the Clerk / Store Keeper Technical category." },
      { tag: "2026 STATUS", q: "When was the Agniveer 2026 online CEE held?", a: "As of October 2026, the Army held the 2026 online Common Entrance Exam from 1 to 16 June 2026, and the results were out by 12 July 2026 on joinindianarmy.nic.in. Clerk / Store Keeper Technical candidates took the typing test in that CEE, so this practice now suits the next recruitment cycle." }
    ]
  }
};

module.exports = { examUniqueCopy };
