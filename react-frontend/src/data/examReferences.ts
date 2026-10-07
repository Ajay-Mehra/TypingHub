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
    "scope": "AIIMS CRE · JAA reference, 2023",
    "summary": "The official examination is CRE. The linked 2023 Junior Administrative Assistant scheme is a historical reference, not a rule for every AIIMS post.",
    "sources": [
      {
        "title": "AIIMS CRE 2023 JAA skill-test scheme (PDF)",
        "url": "https://docs.aiimsexams.ac.in/CRE_AIIMS_Data/29_1.pdf",
        "note": "Notice 245/2023, group post 29 (JAA/LDC): qualifying typing at 35 WPM English or 30 WPM Hindi in a 10-minute test."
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
    "scope": "Supreme Court · JCA 2025",
    "summary": "The JCA 2025 scheme specifies 35 WPM English in a 10-minute computer typing test, with the notice’s 3% mistake allowance.",
    "sources": [
      {
        "title": "Supreme Court JCA 2025 advertisement (PDF)",
        "url": "https://cdnbbsr.s3waas.gov.in/s3ec0490f1f4972d133619a60c30f3559e/uploads/2025/02/2025020434.pdf",
        "note": "No. F.6/2025-SC (RC), 4 February 2025: English typing on computer, 10 minutes, 35 WPM, mistakes up to 3% of words."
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
        "note": "Minimum accuracy: 90% English and 85% Hindi. The 95% target in this tool is a practice setting."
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
        "note": "Hindi typing about 350 words, 10 minutes, 50 marks; Remington Gail; 0.50 marks deducted per error or omitted word, 0.10 per Backspace."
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
    "scope": "High Court / SSSC · identify the recruiter",
    "summary": "Direct High Court recruitment and SSSC subordinate-court recruitment are separate. Do not apply a Punjab or Haryana Clerk scheme to every court post.",
    "sources": [
      {
        "title": "SSSC Punjab Clerk 2022 advertisement (PDF)",
        "url": "https://www.sssc.gov.in/storage/notices/Punjab%20clerk%202022%20Advt.pdf",
        "note": "Notice 30C/SSSC/PB/2022 (historical): the Computer Proficiency Test included a spreadsheet test and English typing at 30 WPM."
      },
      {
        "title": "SSSC recruitment notices",
        "url": "https://sssc.gov.in",
        "note": "Choose your state, post and recruitment cycle."
      }
    ]
  },
  "Allahabad High Court Test": {
    "scope": "Allahabad High Court · historical RO/ARO guide",
    "summary": "The 2021 RO/ARO/Computer Assistant pattern is a historical reference. Confirm current post-specific rules; APS and other court posts may differ.",
    "sources": [
      {
        "title": "Allahabad High Court recruitment notices",
        "url": "https://www.allahabadhighcourt.in/calendar/itemWiseList.jsp?group=7",
        "note": "Check the current notification and computer-knowledge-test instructions."
      },
      {
        "title": "RO/ARO/Computer Assistant 2021 notice",
        "url": "https://www.allahabadhighcourt.in/event/event_9828_17-08-2021.html",
        "note": "Historical (17 August 2021): objective test and Computer Knowledge Test in CBT mode. Not a new recruitment notice."
      }
    ]
  },
  "UP Police Typing Test": {
    "scope": "UP Police · Computer Operator reference",
    "summary": "Computer Operator, ASI clerical and other police posts have different recruitment rules. Match the post before selecting a practice pattern.",
    "sources": [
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
        "title": "IBPS official recruitment notices",
        "url": "https://www.ibps.in",
        "note": "Example recruiting authority only. Selection stages depend on the employer and post."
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
    "sources": []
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
        "title": "CBSE recruitment notices",
        "url": "https://www.cbse.gov.in/cbsenew/recruitment.html",
        "note": "Choose the Superintendent advertisement and its later skill-test notice only if CBSE is your recruiter."
      }
    ]
  }
};

