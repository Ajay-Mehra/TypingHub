/** Official-reference directory for the shared exam guide. Research: 3 October 2026.
 * Scope labels intentionally distinguish a dated scheme, a historical example,
 * an unverified current notice and general practice. A portal is not a verified cutoff.
 * Keep this in sync with the guide copy; never change typing-engine targets here.
 */
export interface ExamReference {
  scope: string;
  summary: string;
  sources: Array<{ title: string; url: string; note: string }>;
}
export const examReferences: Record<string, ExamReference> = {
  "SSC CGL DEST": {
    "scope": "SSC CGL · 2026 notice",
    "summary": "DEST uses about 2,000 key depressions in 15 minutes. The notice defines exemptions and higher standards for specified posts.",
    "sources": [
      {
        "title": "SSC CGL examination notice (PDF)",
        "url": "https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_cgl_2025.pdf",
        "note": "Read the DEST section and post-specific provisions; the document title takes precedence over the filename."
      },
      {
        "title": "SSC notices and updates",
        "url": "https://ssc.gov.in",
        "note": "Check subsequent skill-test instructions and corrigenda for your recruitment."
      }
    ]
  },
  "SSC CHSL Typing Test": {
    "scope": "SSC CHSL · 2026 notice",
    "summary": "LDC/JSA typing and DEO data-entry tests have different speeds and durations. Select the pattern for your post.",
    "sources": [
      {
        "title": "SSC CHSL 2026 examination notice (PDF)",
        "url": "https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_chsl_2026.pdf",
        "note": "Para 13.9.13: LDC/JSA 35 WPM English (about 10,500 KDPH) or 30 WPM Hindi (about 9,000 KDPH) in 10 minutes. DEO: 15 minutes at 15,000 or 8,000 KDPH depending on the department."
      }
    ]
  },
  "RRB NTPC Typing Test": {
    "scope": "RRB NTPC · CEN-specific CBTST",
    "summary": "Graduate and undergraduate recruitments have separate CENs. Read the CBTST instructions issued for your own CEN before choosing language and correction settings.",
    "sources": [
      {
        "title": "RRB Chandigarh recruitment notices",
        "url": "https://rrb.indianrailways.gov.in/chandigarh",
        "note": "Find the CBTST notice for CEN 05/2024 or CEN 06/2024 under Recruitment (CENs). The board's former rrbcdg.gov.in links now redirect here."
      },
      {
        "title": "CEN 06/2024 CBTST special instructions (PDF, RRB Ahmedabad)",
        "url": "https://rrbahmedabad.gov.in/wp-content/uploads/2024/09/Special-Instructions-to-CBTST-CEN-06-2024-6.2.2026.pdf",
        "note": "Reported (6 February 2026): 10-minute test, 30 WPM English or 25 WPM Hindi, mistakes up to 5% ignored, 10 words deducted per mistake, no editing tools. Confirm in the PDF."
      }
    ]
  },
  "AIIMS CRE Test": {
    "scope": "AIIMS CRE-5 · Group 3, Notice 93/2026",
    "summary": "Annexure V separates clerical typing from English-only DEO Grade A: 15 minutes, Hindi Mangal/Inscript and Backspace allowed. Other CRE cycles and post groups have separate instructions.",
    "sources": [
      {
        "title": "AIIMS CRE-5 detailed recruitment advertisement (PDF)",
        "url": "https://rrpdocuments.aiimsexams.ac.in/1781357690245-579948214.pdf",
        "note": "Notice 93/2026, Annexure V pages 145–148: clerical 35/30 WPM; DEO Grade A 2,000 key depressions in 15 minutes; 50-stroke full-error deduction. The document host may restrict direct access; use the official notices portal if needed."
      },
      {
        "title": "AIIMS examination notices",
        "url": "https://aiimsexams.ac.in",
        "note": "Confirm the CRE advertisement, post group and latest skill-test scheme."
      }
    ]
  },
  "KVS Typing Test": {
    "scope": "KVS / NVS · recruitment 01/2025",
    "summary": "Read the joint recruitment notice with Corrigendum-2. Identify your organisation and post before applying a typing or computer-proficiency requirement.",
    "sources": [
      {
        "title": "CBSE KVS/NVS Corrigendum-2 (PDF)",
        "url": "https://www.cbse.gov.in/cbsenew/documents/Qualification_Corrigendum_05122025.pdf",
        "note": "4 December 2025: corrected JSA/Junior Assistant qualification lists 35 WPM English or 30 WPM Hindi."
      },
      {
        "title": "KVS/NVS non-teaching syllabus (PDF)",
        "url": "https://www.cbse.gov.in/cbsenew/documents/Syllabus_Non_Teaching_KVS_NVS_2025_13112025.pdf",
        "note": "JSA skill test: qualifying typing (35 WPM English or 30 WPM Hindi) plus a computer-proficiency test. Read with later corrigenda."
      }
    ]
  },
  "EPFO SSA Test": {
    "scope": "EPFO SSA · direct recruitment 2023",
    "summary": "The 2023 SSA recruitment used a qualifying skill test: 35 WPM English or 30 WPM Hindi. Departmental or probation tests can have different rules.",
    "sources": [
      {
        "title": "Official SSA 2023 advertisement — archived PDF",
        "url": "https://web.archive.org/web/20230327060402/https%3A//www.epfindia.gov.in/site_docs/PDFs/Recruitments_PDFs/Advertisement_for_SSA_24032023.pdf",
        "note": "Archived original government PDF; qualification paragraph 3.2 gives English 35/Hindi 30 WPM, five strokes per word and ten minutes. Use the applicable later notice for another cycle."
      },
      {
        "title": "Official November 2023 SSA typing instructions — archived PDF",
        "url": "https://web.archive.org/web/20231128230233/https%3A//www.epfindia.gov.in/site_docs/PDFs/Recruitments_PDFs/Exam_SSATypingTest_02112023.pdf",
        "note": "Both pages visually reviewed 13 November 2026: Hindi Mangal/Inscript, ten minutes (fifteen for eligible PwBD), corrections throughout, Backspace while timer runs, specified full mistakes, five-stroke words and correct words divided by ten. This is direct SSA recruitment, not a departmental examination."
      },
      {
        "title": "EPFO recruitment notices",
        "url": "https://www.epfo.gov.in/recruitments/",
        "note": "The 2023 SSA advertisement and skill-test PDFs are no longer at their former epfindia.gov.in addresses; check this page for current and archived notices."
      }
    ]
  },
  "MP CPCT Test": {
    "scope": "MP CPCT · official rule book",
    "summary": "CPCT reports computer proficiency and typing skills separately. Check which qualifying skills your recruiting department requires.",
    "sources": [
      {
        "title": "MP CPCT rule book (PDF)",
        "url": "https://www.cpct.mp.gov.in/per/g01/pub/1172/ASM/WebPortal/1/PDF/CPCT_Rule_book_Modified.pdf",
        "note": "Minimum passing typing scores: 30 NWPM English and 20 NWPM Hindi; each typing section is available for 15 minutes."
      },
      {
        "title": "CPCT official portal",
        "url": "https://www.cpct.mp.gov.in/per/g01/pub/1172/ASM/WebPortal/1/index.html",
        "note": "Current notices, mock-test links and scorecard-validity information."
      }
    ]
  },
  "Delhi Police HCM Test": {
    "scope": "Delhi Police · Head Constable (Ministerial)",
    "summary": "The HCM 2025 typing test is conducted by Delhi Police: 30 WPM English or 25 WPM Hindi, 10 minutes, 25 marks. Computer formatting is a separate stage. Do not use Constable Executive or AWO/TPO rules.",
    "sources": [
      {
        "title": "SSC recruitment notices",
        "url": "https://ssc.gov.in",
        "note": "Find Head Constable (Ministerial) in Delhi Police Examination, 2025 and later skill-test instructions."
      }
    ]
  },
  "Delhi High Court Test": {
    "scope": "Delhi High Court · 2026 notices",
    "summary": "JJA/Restorer and SPA/PA have different typing-speed requirements. SPA/PA recruitment also includes shorthand.",
    "sources": [
      {
        "title": "JJA / Restorer 2026 notice (PDF)",
        "url": "https://delhihighcourt.nic.in/files/2026-01/recuritment/vacancy_notice_jja_0.pdf",
        "note": "Qualifying English typing: 35 WPM, 10 minutes; mistakes up to 3% as specified."
      },
      {
        "title": "SPA / PA 2026 circular (PDF)",
        "url": "https://delhihighcourt.nic.in/files/2026-09/recuritment/vacancy_circular_for_spa.pdf",
        "note": "Qualifying English typing: 40 WPM, 10 minutes, mistakes up to 3%; shorthand tests follow as a separate stage."
      }
    ]
  },
  "Supreme Court JCA Test": {
    "scope": "Supreme Court · JCA 2026",
    "summary": "The JCA 2026 scheme specifies a 10-minute English typing test on computer at 35 WPM, for 50 marks with 25 to qualify, and mistakes up to 3% of the total words typed.",
    "sources": [
      {
        "title": "Supreme Court JCA 2026 notice (PDF)",
        "url": "https://cdnbbsr.s3waas.gov.in/s3ec0490f1f4972d133619a60c30f3559e/uploads/2026/09/2026093036.pdf",
        "note": "No. F.6/2026-SC(RC), 30 September 2026: 250 vacancies, applications 7–28 October 2026. Typing Speed Test on computer in English, minimum 35 WPM, 10 minutes, 50 marks (minimum qualifying 25), mistakes allowed 3% of the total words typed."
      },
      {
        "title": "Previous cycle: JCA 2025 advertisement (PDF)",
        "url": "https://cdnbbsr.s3waas.gov.in/s3ec0490f1f4972d133619a60c30f3559e/uploads/2025/02/2025020434.pdf",
        "note": "No. F.6/2025-SC (RC), 4 February 2025: same speed, time and 3% allowance; typing marks were not stated."
      }
    ]
  },
  "Patna High Court Test": {
    "scope": "Patna High Court · COT 2026 example",
    "summary": "Computer Operator-cum-Typist 2026 specifies 40 WPM English and 30 WPM Hindi, with 10 minutes per language. Other posts have their own schemes.",
    "sources": [
      {
        "title": "Computer Operator-cum-Typist 2026 advertisement (PDF)",
        "url": "https://patnahighcourt.gov.in/getfile/MTA1MDc%3D-m31Xuk1D5BQ%3D",
        "note": "Minimum accuracy: 90% English and 85% Hindi. This tool uses those thresholds for practice feedback; its error report does not reproduce official marks."
      },
      {
        "title": "Patna High Court recruitment notices",
        "url": "https://patnahighcourt.gov.in/notices/recruitments",
        "note": "Use your post’s advertisement and later typing-test instructions."
      }
    ]
  },
  "MP High Court Test": {
    "scope": "MP High Court · Assistant Grade-III 2026 and JJA 2022",
    "summary": "The 2026 Assistant Grade-III (district courts) advertisement sets a Hindi-only typing skill test. The older JJA 2022 scheme tested Hindi and English separately and belongs to a different post.",
    "sources": [
      {
        "title": "MP High Court Assistant Grade-III 2026 advertisement (PDF)",
        "url": "https://mphc.gov.in/storage/PDF/web_pdf/ME/Advertisement%20AG-III%20District%20Court-2026.pdf",
        "note": "Section D, printed pages 17–18: Hindi Remington GAIL, about 350 words in 10 minutes, 50 marks. Only Backspace may be used for corrections. The notice specifies deductions of 0.50 per error or omission and 0.10 per Backspace."
      },
      {
        "title": "MP High Court JJA 2022 advertisement (PDF)",
        "url": "https://mphc.gov.in/PDF/web_pdf/RE/Advertisement%20JJA%20High%20Court-2022.pdf",
        "note": "Historical scheme: Hindi 300 words and English 350 words, 10 minutes and 40 marks each."
      },
      {
        "title": "MP High Court examination cell",
        "url": "https://mphc.gov.in/exam-cell",
        "note": "Check the current post, year, keyboard and evaluation instructions."
      }
    ]
  },
  "Bihar Police Typing Test": {
    "scope": "Bihar Police · post-specific recruitment",
    "summary": "Steno ASI, clerical and other police recruitments cannot be represented by one typing cutoff. This page’s timer and accuracy target are for practice.",
    "sources": [
      {
        "title": "BPSSC Steno ASI advertisement 01/2024 (PDF)",
        "url": "https://bpssc.bihar.gov.in/Advts/Advt.%20No.-01-2024-Steno%20ASI.pdf",
        "note": "Historical example for Steno Assistant Sub-Inspector only; check shorthand and typing separately."
      },
      {
        "title": "BPSSC official notices",
        "url": "https://bpssc.bihar.gov.in",
        "note": "Find the post and advertisement number on your application."
      }
    ]
  },
  "Punjab & Haryana High Court Test": {
    "scope": "SSSC · subordinate-court Clerk computer proficiency test",
    "summary": "The Punjab 2026 Clerk test uses 30 net WPM in English over 10 minutes and a separately evaluated spreadsheet task.",
    "sources": [
      {
        "title": "SSSC Punjab Clerk 2026 advertisement (PDF)",
        "url": "https://mail.sssc.gov.in/storage/notices/Advt%20dated%2003.10.2026%20Pb%20Clerk.pdf",
        "note": "Notice 37C/SSSC/PB/2026, page 6. Net WPM equals words typed minus mistakes, divided by ten. The separate spreadsheet test requires 4 out of 10 marks."
      },
      {
        "title": "SSSC Clerk computer proficiency criteria (PDF)",
        "url": "https://www.sssc.gov.in/storage/notices/critria%20for%20CPT.pdf",
        "note": "Historical joint Punjab, Haryana and Chandigarh criteria describe a supplied paper and the same 30 net WPM formula."
      },
      {
        "title": "SSSC recruitment notices",
        "url": "https://sssc.gov.in",
        "note": "Choose your state, post and recruitment cycle."
      }
    ]
  },
  "Allahabad High Court Test": {
    "scope": "Allahabad High Court · RO/ARO 2021 and District Clerk 2024–25",
    "summary": "These are separate dated schemes: RO/ARO uses English and 20 minutes; District Clerk uses English and Hindi, 10 minutes per language. Practice diagnostics do not reproduce official marks or establish APS rules.",
    "sources": [
      {
        "title": "Allahabad High Court recruitment notices",
        "url": "https://www.allahabadhighcourt.in/calendar/itemWiseList.jsp?group=7",
        "note": "Find the applicable advertisement. District Clerk 2024–25 Group C instructions specify about 300 English / 250 Hindi words, 30/25 WPM and Mangal/Inscript."
      },
      {
        "title": "RO/ARO/Computer Assistant 2021 notice",
        "url": "https://www.allahabadhighcourt.in/event/event_9828_17-08-2021.html",
        "note": "Historical (17 August 2021): objective test and Computer Knowledge Test in CBT mode. Not a new recruitment notice."
      }
    ]
  },
  "UP Police Typing Test": {
    "scope": "UP Police · ASI / SI recruitment 2023 procedure",
    "summary": "Computer Operator, ASI clerical and other police posts have different recruitment rules. Match the post before selecting a practice pattern.",
    "sources": [
      {
        "title": "UPPRPB ASI / SI typing procedure — 23 January 2026 (PDF)",
        "url": "https://uppbpb.gov.in/FilesUploaded/Notice/Adobe%20Scan%20Jan%2023,%202026%20(2)46034e8e-ab76-46d9-88e3-d0a8452fb5ca.pdf",
        "note": "Recruitment 2023: Clerk/SI Confidential 500 English and 400 Hindi words, 15 minutes each, 20-minute interval; Accounts 250 Hindi words in 15 minutes. The 85% denominator is all given words."
      },
      {
        "title": "UP Police official recruitment notices",
        "url": "https://uppbpb.gov.in",
        "note": "Read your advertisement and skill-test instructions; practice targets do not establish official marks."
      }
    ]
  },
  "UPSSSC Junior Assistant Test": {
    "scope": "UPSSSC · check your advertisement",
    "summary": "Hindi and English preparation should follow your advertisement. The timer and speed targets here are practice settings; verify font, editing and penalty rules in the original instructions.",
    "sources": [
      {
        "title": "UPSSSC official notices",
        "url": "https://upsssc.gov.in",
        "note": "Find Junior Assistant / Kanishth Sahayak and your advertisement number. Current instructions could not be independently retrieved during this update."
      }
    ]
  },
  "PSSSB Clerk Test": {
    "scope": "PSSSB · check your advertisement",
    "summary": "Prepare for the languages named in your Clerk advertisement. The practice accuracy target is not a verified official cutoff for every PSSSB recruitment.",
    "sources": [
      {
        "title": "Punjab SSSB recruitment notices",
        "url": "https://sssb.punjab.gov.in",
        "note": "Confirm language, Punjabi keyboard layout, duration and error allowance in the skill-test notice. Current notice text could not be independently retrieved during this update."
      }
    ]
  },
  "RSMSSB LDC Test": {
    "scope": "RSSB · Clerk Grade-II / Junior Assistant",
    "summary": "The typing stage has four 10-minute papers of 25 marks each, covering speed and efficiency. Use the cycle-specific instructions to confirm software and correction rules.",
    "sources": [
      {
        "title": "RSSB official website",
        "url": "https://rssb.rajasthan.gov.in",
        "note": "Current Clerk Grade-II / Junior Assistant notices and typing-test instructions."
      },
      {
        "title": "RSSB archived notices",
        "url": "https://rsmssb.rajasthan.gov.in/show_archived?menuName=ApBuI6wdvnNKC6MoOgFsfXwFRsE7cKLr&theme=Red",
        "note": "Lists Clerk Grade-II / Jr Asst 2024 typing instructions dated 12 December 2024: four 10-minute papers of 25 marks, minimum 9 marks in each."
      }
    ]
  },
  "Rajasthan High Court Test": {
    "scope": "Rajasthan High Court · post-specific recruitment",
    "summary": "High Court JJA/JA/Clerk and district-court recruitment schemes must be checked separately. The 5-minute setting on this page is a practice session.",
    "sources": [
      {
        "title": "Rajasthan High Court recruitment updates",
        "url": "https://hcraj.nic.in/hcraj/recruitment.php",
        "note": "Find the specific advertisement and typing/efficiency scheme. No single current pattern is asserted here."
      }
    ]
  },
  "Bombay High Court Test": {
    "scope": "Bombay High Court · post-specific recruitment",
    "summary": "High Court and district-court Clerk or Stenographer notices can require different languages and speeds. Check whether English, Marathi or both apply.",
    "sources": [
      {
        "title": "Bombay High Court recruitment notices",
        "url": "https://bombayhighcourt.gov.in/bhc/",
        "note": "Open the Recruitment section on the home page. Use the advertisement for the named establishment; do not combine requirements from different courts."
      }
    ]
  },
  "Banking Typing Practice": {
    "scope": "Independent banking-themed practice",
    "summary": "This is a financial-vocabulary typing exercise. It does not imply that IBPS or every bank recruitment includes a separate typing test.",
    "sources": [
      {
        "title": "IBPS Customer Service Associate XVI recruitment notice",
        "url": "https://www.ibps.in/wp-content/uploads/Notification_CRP_CSA_XVI-Final.pdf",
        "note": "This notice describes preliminary and main exams and local-language proficiency. The course provides separate English typing practice using banking vocabulary."
      }
    ]
  },
  "District Court Typing Test": {
    "scope": "General district-court practice",
    "summary": "There is no nationwide district-court typing pattern. Identify the state, district and post, then match the practice session to that notice.",
    "sources": [
      {
        "title": "District courts directory",
        "url": "https://ecourts.gov.in/ecourts2.0/?p=dist_court",
        "note": "Find the recruiting district court and its recruitment section."
      }
    ]
  },
  "Junior Assistant Typing Test": {
    "scope": "General Junior Assistant practice",
    "summary": "Different departments use different Junior Assistant schemes. The figures on this page are TypingHub practice targets, not a common government cutoff.",
    "sources": [{
      "title": "CBSE Direct Recruitment Quota 2026 detailed advertisement",
      "url": "https://www.cbse.gov.in/cbsenew/documents/Detailed_Advertisement_Direct_Recruitment_02122025.pdf",
      "note": "CBSE specifies 35 WPM English or 30 WPM Hindi for its own Junior Assistant recruitment. Other Junior Assistant posts can use different thresholds and controls."
    }]
  },
  "Junior Court Assistant Typing Test": {
    "scope": "General court-assistant practice",
    "summary": "This page builds English legal typing skills. Supreme Court JCA and individual High Court recruitments have separate notices and practice pages.",
    "sources": []
  },
  "Superintendent Typing Test": {
    "scope": "General Superintendent practice",
    "summary": "The recruiting organisation defines the skill test. CBSE recruitment is one example, not a universal Superintendent typing scheme.",
    "sources": [
      {
        "title": "CBSE Direct Recruitment Quota 2026 detailed advertisement",
        "url": "https://www.cbse.gov.in/cbsenew/documents/Detailed_Advertisement_Direct_Recruitment_02122025.pdf",
        "note": "CBSE requires qualifying computer typing at 35 WPM English or 30 WPM Hindi for Superintendent in this cycle."
      }
    ]
  },
  // Added 9 Oct 2026 from docs/exam-research-2026-10-09 (official notices).
  "CAPF HCM Typing Test": {
    "scope": "CAPF HC (Ministerial) · 2024 common recruitment",
    "summary": "One MHA notice, run by BSF as nodal force, covers HC (Ministerial) in BSF, CRPF, ITBP, CISF and SSB and Havildar (Clerk) in Assam Rifles. Older force-specific notices differed.",
    "sources": [
      {
        "title": "BSF recruitment portal",
        "url": "https://rectt.bsf.gov.in",
        "note": "Detailed advertisement dated 9 June 2024 (Employment News 8 June 2024), corrigenda 6 and 13 March 2025: English 35 WPM (10,500 KDPH) on computer or Hindi 30 WPM (9,000 KDPH) in Mangal, 10 minutes, qualifying. Mistakes up to 5% of words typed are allowed; 10 words are deducted for each mistake beyond 5%. The original PDF link on the portal no longer opens, so check the portal for the current copy."
      },
      {
        "title": "BSF notice on the HC (Min) / Hav (Clerk) CBT (PDF)",
        "url": "https://d3t79nicn48uzj.cloudfront.net/bsf/post/1787218879.pdf",
        "note": "CBT on 2–3 September 2026. The typing skill test follows; no date had been announced on 9 October 2026."
      },
      {
        "title": "BSF CBT shortlisting notice (PDF)",
        "url": "https://d3t79nicn48uzj.cloudfront.net/bsf/custom/1756724609.pdf",
        "note": "1 September 2025: 2,67,041 HC (Min) / Hav (Clerk) candidates shortlisted for the CBT."
      }
    ]
  },
  "DSSSB JJA Typing Test": {
    "scope": "DSSSB Advt 04/2026 · Post Code 806/26",
    "summary": "Delhi District Courts Junior Judicial Assistant: English typing on computer at 40 WPM, qualifying. Advt 04/2026 does not state the duration, error rule or Backspace rule.",
    "sources": [
      {
        "title": "DSSSB Advertisement 04/2026 (PDF)",
        "url": "https://dsssb.delhi.gov.in/sites/default/files/DSSSB/circulars-orders/final_adv.pdf",
        "note": "Junior Judicial Assistant, Post Code 806/26: 174 vacancies (151 District & Sessions Courts, 23 Family Courts); applications 6 October to 4 November 2026; graduate with typing speed of not less than 40 WPM on computer; skill test qualifying."
      },
      {
        "title": "Previous cycle: general instructions for Post Code 802/24 (PDF)",
        "url": "https://dsssb.delhi.gov.in/sites/default/files/DSSSB/circulars-orders/general_instructions_802-2024.pdf",
        "note": "The earlier JJA cycle’s typing test lasted 10 minutes on printed English matter. Use it only as a guide until DSSSB issues instructions for 806/26."
      }
    ]
  },
  "DSSSB LDC Typing Test": {
    "scope": "DSSSB Advt 05/2023 · Post Code 802/23",
    "summary": "Post Code 802/23 clerical typing: 35 WPM English or 30 WPM Hindi, ten minutes in screen-to-screen mode. July 2026 instructions give Hindi font/layout options and advance OARS language choice. Practice accuracy is not a published error allowance.",
    "sources": [
      {
        "title": "DSSSB 802/23 general typing instructions (PDF)",
        "url": "https://dsssb.delhi.gov.in/sites/default/files/DSSSB/circulars-orders/general_instructions_1978_1.pdf",
        "note": "Issued 15 July and uploaded 16 July 2026; all six pages visually reviewed 13 November. Screen-to-screen; English 35/Hindi 30 WPM; ten minutes, fifteen for eligible PwBD. Hindi KrutiDev/Mangal with Remington GAIL/Inscript. Language chosen in advance through OARS; no test-day change. Numeric error allowance and Backspace policy are not specified."
      },
      {
        "title": "DSSSB Advertisement 05/2023 (PDF)",
        "url": "https://dsssb.delhi.gov.in/sites/default/files/DSSSB/circulars-orders/final_05-23_advt_combined.pdf",
        "note": "Dated 22 December 2023: Grade-IV/Junior Assistant eligibility includes 35 WPM English or 30 WPM Hindi. July 2026 instructions separately specify the advance OARS language choice for that sitting."
      },
      {
        "title": "DSSSB typing-test notice (PDF)",
        "url": "https://dsssb.delhi.gov.in/sites/default/files/DSSSB/circulars-orders/typing_test_1.pdf",
        "note": "Skill test only on computers, time allowed 10 minutes (15 minutes for PwBD), screen-to-screen mode. The notice scheduled the 802/23 typing test for 27–31 July 2026."
      }
    ]
  },
  "HPRCA JOA (IT) & Clerk Typing Test": {
    "scope": "HPRCA · Advt 01/2026 and 13/2026",
    "summary": "Junior Office Assistant (IT) and Clerk: 30 WPM English or 25 WPM Hindi on computer. Duration, error rule and Backspace rule are not stated in the adverts read.",
    "sources": [
      {
        "title": "HPRCA advertisements",
        "url": "https://hprca.hp.gov.in",
        "note": "Advt 01/2026 (21 January 2026), JOA (IT) Post Code 26001, 234 posts; Advt 13/2026 (7 August 2026), Clerk Post Code 26045, 40 posts. Advt 13/2026 states the skill test is qualifying. Check later addenda and the typing-test notice for your post code."
      }
    ]
  },
  "HP District Court Clerk Typing Test": {
    "scope": "HP High Court · Advt DJ-ADVT./2026 (1)",
    "summary": "District Judiciary Clerk: 30 WPM English and 25 WPM Hindi (Kruti Dev 10), both compulsory, 10 minutes each, only 10% mistakes, merely qualifying.",
    "sources": [
      {
        "title": "Clerk advertisement DJ-ADVT./2026 (1) (PDF)",
        "url": "https://highcourt.hp.gov.in/uploads/recruitment/recruitment_1786092260_7203.pdf",
        "note": "Dated 5 August 2026: 141 Clerk posts (84 regular, 57 contract); 30 WPM in English and 25 WPM in Hindi on computers using Kruti Dev-10; applications closed 10 September 2026."
      },
      {
        "title": "Instructions to candidates for the Clerk typing test (PDF)",
        "url": "https://highcourt.hp.gov.in/pdf/Clerk-DJ-Instructions%20to%20Candidates-Typing%20Test_28032023.pdf",
        "note": "10 minutes per test; only 10% mistakes permitted as per rules; the test is merely qualifying; the High Court provides software and keyboards."
      }
    ]
  },
  "Telangana Court Typist Test": {
    "scope": "Telangana High Court · Notification 3/2026",
    "summary": "District Judiciary Typist: 10-minute English typing test on computer at 45 WPM for 100 marks. Selection also considers applicable experience weightage.",
    "sources": [
      {
        "title": "Typist Notification No. 3/2026 (PDF)",
        "url": "https://tshc.gov.in/documents/recruit_2026_01_19T20_25_36.pdf",
        "note": "19 January 2026: English typewriting test with computers for 10 minutes at 45 WPM for 100 marks; minimum 40% OC/EWS, 35% BC, 30% SC/ST/PH."
      },
      {
        "title": "Telangana High Court recruitment documents",
        "url": "https://tshc.gov.in/hcts/showChildDocTypes?id=95",
        "note": "Use the notices for your post and sitting date to confirm candidate instructions."
      }
    ]
  },
  "AP Court Typist Test": {
    "scope": "AP High Court · Notifications 3/2025-RC and 6/2025-RC",
    "summary": "District Judiciary Typist and Copyist: 10-minute English test on computer, Backspace, Ctrl and arrow keys disabled, up to 450 words, 50 marks. No WPM figure is published.",
    "sources": [
      {
        "title": "Typist Notification 3/2025-RC (PDF)",
        "url": "https://aphc.gov.in/docs/06052025-3.pdf",
        "note": "6 May 2025: skill test of 50 marks with the merit list on skill-test marks; minimum 40% OC/EWS, 35% BC, 30% SC/ST/PwBD; the CBT is for shortlisting."
      },
      {
        "title": "Typing-test instructions (PDF)",
        "url": "https://aphc.gov.in/docs/notification_1770370440_0.pdf",
        "note": "Instructions for the 2025 recruitment, published 6 February 2026. The 10-minute test uses a printed reference and continuous input, caps entry at 450 words and disables Backspace, Ctrl and arrow keys."
      }
    ]
  },
  "CSIR JSA Typing Test": {
    "scope": "CSIR labs · SSC methodology",
    "summary": "35 WPM English or 30 WPM Hindi in 10 minutes. Mistakes up to 5% (UR/OBC/SC/OH/VH) or 7% (ST/HH/ESM) are ignored. Each lab issues its own instructions.",
    "sources": [
      {
        "title": "CSIR-CMERI typing-test instructions, Advt 02/2025 (PDF)",
        "url": "https://cmeri.res.in/sites/default/files/Instructions-for-Computer-Based-Typing-Test-under-CSIR-CMERI%20Advt.02_2025.pdf",
        "note": "Annexes CSIR letters of 23 April 2014 and 13 July 2015 adopting SSC methodology: words = key strokes / 5; net speed after excess mistakes; full and half mistakes defined."
      },
      {
        "title": "CSIR-CDRI proficiency-test instructions (PDF)",
        "url": "https://www.cdri.res.in/pdf/recruitment/NoticeInstructionforProficiencytest.pdf",
        "note": "CDRI’s 2025 instructions say Backspace is not allowed. Other labs may differ."
      }
    ]
  },
  "EMRS JSA Typing Test": {
    "scope": "NESTS · ESSE-2025",
    "summary": "Junior Secretariat Assistant: 35 WPM English or 30 WPM Hindi, type test through computer, qualifying. Duration and error rules are not published.",
    "sources": [
      {
        "title": "ESSE-2025 Information Bulletin (PDF)",
        "url": "https://nests.tribal.gov.in/WriteReadData/RTF1984/1758279652.pdf",
        "note": "19 September 2025: minimum 35 WPM English or 30 WPM Hindi; the skill test (type test through computer) is of qualifying nature."
      },
      {
        "title": "NESTS notices",
        "url": "https://nests.tribal.gov.in/showfile.php?lang=1&level=1&ls_id=1028&lid=637",
        "note": "The Tier-II JSA result notice of 5 September 2026 says the skill-test schedule will be notified subsequently."
      }
    ]
  },
  "WBPSC Clerkship Typing Test": {
    "scope": "WBPSC · Clerkship Exam 2024, Advt 12/2024",
    "summary": "Typing on computer at 20 WPM English or 10 WPM Bengali must be qualified before final merit. Duration and error rules are not stated.",
    "sources": [
      {
        "title": "Clerkship Examination 2024 advertisement (PDF)",
        "url": "https://psc.wb.gov.in/Download?param1=CLERKSHIP2024.pdf&param2=advertisement",
        "note": "Advt 12/2024, published 6 October 2026: computer operation and typing follow Parts I and II. Choose 20 WPM English or 10 WPM Bengali in the application."
      },
      {
        "title": "Clerkship 2019 computer type-test instructions, issued March 2022 (PDF)",
        "url": "https://psc.wb.gov.in/Download?param1=An_20220315165358_GI_5-2019.pdf&param2=advertisement",
        "note": "Historical sitting: 10 minutes, minimum 200 English or 100 Bengali words for standard candidates, and Backspace and arrow keys expressly permitted. The later advertisement has not specified these operating rules."
      }
    ]
  },
  "UKSSSC Junior Assistant Typing Test": {
    "scope": "UKSSSC · Hindi-focused Junior Assistant practice; post-specific Advt 80/2026 requirements",
    "summary": "Standing Hindi instructions specify 10 minutes, Kruti Dev 010, 4,000 KDPH and a key-depression error rule. Advt 80 contains different post requirements. Unicode practice feedback is not the official physical-key-depression score. The 4 November notice postponed the proposed 15 November written exam.",
    "sources": [
      {
        "title": "UKSSSC typing-test instructions (PDF)",
        "url": "https://cdnbbsr.s3waas.gov.in/s34ffd0e19d2069412274bd3025b0e176c/uploads/2025/06/202506061578669666.pdf",
          "note": "All 3 pages visually reviewed 13 November 2026: Kruti Dev 010; two-minute trial; ten-minute Hindi test; 4,000 KDPH; 5% key-depression allowance, then 5 correct key depressions deducted per excess wrong depression. Backspace correction is described; no RSSB word-commit rule is inferred."
        },
        {
          "title": "Advertisement 80/2026 (PDF)",
          "url": "https://cdnbbsr.s3waas.gov.in/s34ffd0e19d2069412274bd3025b0e176c/uploads/2026/08/202608311041608906.pdf",
          "note": "Pages 7–9 illustrate post-specific differences: Senior Assistant Hindi 25/English 30 WPM; Registration Clerk Hindi 4,000 KDPH; Transport JA also has separate data-entry requirements. This page covers Hindi preparation rather than every technical component of all 553 posts."
        },
        {
          "title": "Advt 80 written-exam postponement, 4 November 2026 (PDF)",
          "url": "https://cdnbbsr.s3waas.gov.in/s34ffd0e19d2069412274bd3025b0e176c/uploads/2026/11/202611041544129192.pdf",
          "note": "The proposed 15 November 2026 written exam is postponed. This notice does not provide a replacement date."
      },
      {
        "title": "UKSSSC official website",
        "url": "https://sssc.uk.gov.in",
          "note": "Check subsequent post-specific instructions and scheduling updates; do not use the superseded 15 November proposed date as a confirmed exam date."
      }
    ]
  },
  "MP Police ASI Typing Test": {
    "scope": "MPESB · ASI (Ministerial) and Subedar (Stenographer) 2026",
    "summary": "Official Schedule Two: two 600-word Hindi paragraphs, 30 minutes each, 100 marks overall and minimum 30 marks. This page offers one practice sitting and training metrics rather than official practical marks.",
    "sources": [
      {
        "title": "MPESB 2026 ASI / Subedar rulebook (PDF)",
        "url": "https://esb.mp.gov.in/rulebooks/RB_2026/Steno_ASI_2026_Rulebook_17092026.pdf",
        "note": "Visually reviewed 13 November 2026: page 1 original dates, page 9 ASI CPCT/Hindi eligibility, page 36 Schedule Two: two 600-word/30-minute Hindi paragraphs, two one-minute familiarisation sessions, full/half Hindi errors and error percentage. No font or committed-word lock established by that page."
      },
      {
        "title": "MPESB official rulebook directory",
        "url": "https://esb.mp.gov.in/rulebooks/rule_books.htm",
        "note": "The 2026 ASI (Ministerial) / Subedar (Stenographer) entry links this rulebook. ASI (Computer) is a different recruitment; check later revised pages and practical notices."
      }
    ]
  },
  "BSSC Inter Level Typing Test": {
    "scope": "BSSC · 2nd Inter Level Combined Competitive Exam (Advt 02/23(A))",
    "summary": "Language and technical qualifications vary by post. The 13 February 2026 corrigendum specifies Hindi30/English40 WPM for two LDC entries; this is not a universal rule. The base advertisement’s Note B defers detailed typing/computer-check instructions. Timer, accuracy and layout here are training defaults.",
    "sources": [
      {
        "title": "Revised Inter Level advertisement 02/23(A) (PDF)",
        "url": "https://bssc.bihar.gov.in/Advertisement/02_23A_Advt.pdf",
        "note": "Page 1: examples of post-specific Hindi or Hindi-and-English technical requirements. Page 17, Note B: detailed typing/computer-check information will be issued after the written examination. Reviewed 12 November 2026."
      },
      {
        "title": "Inter Level corrigendum, 13 February 2026 (PDF)",
        "url": "https://bssc.bihar.gov.in/Advertisement/766_13_02_2026.pdf",
        "note": "Page 3: two specified LDC entries under Labour Resources and Migrant Workers Welfare name Hindi30/English40 WPM technical qualifications. Other entries differ. No universal timer, accuracy formula or editing restriction is established by this table."
      },
      {
        "title": "BSSC notice board",
        "url": "https://bssc.bihar.gov.in/NoticeBoard.htm",
        "note": "Check subsequent post-specific instructions and corrigenda. The 9 February 2026 Sainik Kalyan typing notice is for Advt 02/25, a separate recruitment."
      }
    ]
  },
  "Agniveer Clerk Typing Test": {
    "scope": "Indian Army · Agniveer Clerk / Store Keeper Technical, Recruiting Year 2027",
    "summary": "The typing test is held during the online Common Entrance Exam; 30 WPM in English is desirable, and only those who qualify are called for Phase-II.",
    "sources": [
      {
        "title": "Join Indian Army",
        "url": "https://joinindianarmy.nic.in",
        "note": "Use the notice for the applicant’s recruiting office and year."
      },
      {
        "title": "Indian Army Agniveer Recruiting Year 2027 notification (PDF)",
        "url": "https://www.telangana.gov.in/wp-content/uploads/2026/02/Recruitment-Notification-for-AGNIVEER-2027.pdf",
        "note": "Paragraph 21.9 describes English typing during the online CEE and a desirable speed of 30 WPM. It does not specify typing duration, correction keys or mistake calculation."
      }
    ]
  }
};

