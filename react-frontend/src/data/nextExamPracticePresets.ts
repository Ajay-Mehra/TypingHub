import type { TypingEngineConfig } from '../components/common/TypingEngine';
type ExamPracticePreset = Omit<TypingEngineConfig, 'testName' | 'passageCategory'>;

/** UPPRPB ASI Clerk/Accounts and SI Confidential, recruitment2023:
 * official typing procedure23Jan2026 pp1–3. No published Backspace lock.
 * The85% denominator is the entire reference, not characters or typed words.
 * Diagnostic alignment is practice feedback; shorthand is outside this tool. */
export const upPolicePracticePreset: ExamPracticePreset = {
  timeLimit:900,strictPassageCategory:true,showPassageLibrary:true,
  referenceWordLimit:{english:500,hindi:400},
  practiceLanguages:['english','hindi'],defaultLanguage:'english',hindiMinWpm:25,hindiLayout:'inscript',
  qualificationCriteria:{minWpm:30,minAccuracy:85},
  evaluation:{profile:{kind:'referenceAccuracy',minPct:85,source:'UPPRPB typing procedure23Jan2026, para4(C–D)'},practiceTarget:true,fixedWindow:true,requireFullDuration:true},
  practiceTargets:[
    {id:'clerk-confidential',label:'ASI Clerk / SI Confidential · EN30 / HI25',testName:'UP Police Clerk / Confidential practice',minWpm:30,minAccuracy:85},
    {id:'accounts',label:'ASI Accounts · Hindi15',testName:'UP Police Accounts Hindi practice',minWpm:15,minAccuracy:85,
      settings:{practiceLanguages:['hindi'],defaultLanguage:'hindi',hindiMinWpm:15,referenceWordLimit:{hindi:250}}},
  ],
};

/** Joint01/2025 corrigendum2 p2 corrects BOTH organisations to35/30.
 * Detailed key rules/duration not independently retrieved from a public
 * candidate instruction:10min/95% and Remington remain practice settings. */
export const kvsNvsPracticePreset = {
  timeLimit:600,strictPassageCategory:true,showPassageLibrary:true,
  practiceLanguages:['english','hindi'] as Array<'english'|'hindi'>,defaultLanguage:'english' as const,
  hindiMinWpm:30,hindiLayout:'remington' as const,qualificationCriteria:{minWpm:35,minAccuracy:95},
  evaluation:{practiceTarget:true,fixedWindow:true,requireFullDuration:true},
};

/** ESSE2025 bulletin printedpp18/29:35/30,PC-only50marks/20qualifying.
 *10min/95% and Hindi practice layout do not translate those marks. */
export const emrsJsaPracticePreset = {
  timeLimit:600,strictPassageCategory:true,showPassageLibrary:true,
  practiceLanguages:['english','hindi'] as Array<'english'|'hindi'>,defaultLanguage:'english' as const,
  hindiMinWpm:30,hindiLayout:'remington' as const,qualificationCriteria:{minWpm:35,minAccuracy:95},
  evaluation:{practiceTarget:true,fixedWindow:true,requireFullDuration:true},
};

/** CRE-5 Notice93/2026 AnnexureV pp145–148:Group3,15min,
 * EN35/HI30 clerical;DEO GradeA2000KD/15min,Englishonly;Mangal/Inscript.
 *50strokes/fullmistake=10five-character words,no free-mistake allowance.
 * Shared alignment's paragraph/Hindi diagnostics remain approximations. */
export const aiimsCrcPracticePreset: ExamPracticePreset = {
  timeLimit:900,strictPassageCategory:true,showPassageLibrary:true,
  practiceLanguages:['english','hindi'],defaultLanguage:'english',hindiMinWpm:30,hindiLayout:'inscript',
  qualificationCriteria:{minWpm:35,minAccuracy:95},
  evaluation:{profile:{kind:'fixedAllowance',freeMistakes:0,wordsPerMistake:10,source:'AIIMS CRE-5 Notice93/2026 AnnexureV,pp145–148'},practiceTarget:true,fixedWindow:true,requireFullDuration:true},
  practiceTargets:[
    {id:'clerical',label:'JAA / LDC / UDC · EN35 / HI30',testName:'AIIMS CRE-5 clerical practice',minWpm:35,minAccuracy:95},
    {id:'deo-a',label:'DEO GradeA · English8000KDPH',testName:'AIIMS CRE-5 DEO GradeA practice',minWpm:8000/300,minAccuracy:95,
      settings:{practiceLanguages:['english'],defaultLanguage:'english',hindiMinWpm:undefined}},
  ],
};

/** Two independent historical recruitments. The English-only RO/ARO2021
 *20min default must never impose its timer/language on DistrictClerk2024.
 * Official marks/punctuation handling are not reproduced by this aligner. */
export const allahabadHighCourtPracticePreset: ExamPracticePreset = {
  timeLimit:1200,strictPassageCategory:true,showPassageLibrary:true,
  referenceWordLimit:{english:500},
  practiceLanguages:['english'],defaultLanguage:'english',qualificationCriteria:{minWpm:25,minAccuracy:95},
  evaluation:{profile:{kind:'wordSpeed',source:'Allahabad RO / ARO2021 FAQ; actual-word practice speed, not official marks'},practiceTarget:true,fixedWindow:true,requireFullDuration:true},
  practiceTargets:[
    {id:'ro-aro-2021',label:'RO / ARO / CA2021 · English20min',testName:'Allahabad RO / ARO2021 practice',minWpm:25,minAccuracy:95},
    {id:'district-clerk-2024',label:'DistrictClerk2024–25 · EN30 / HI25 ·10min',testName:'Allahabad DistrictClerk2024–25 practice',minWpm:30,minAccuracy:95,
      settings:{timeLimit:600,practiceLanguages:['english','hindi'],defaultLanguage:'english',hindiMinWpm:25,hindiLayout:'inscript',referenceWordLimit:{english:300,hindi:250},
        evaluation:{profile:{kind:'nwpm',source:'AHCRE2024 GroupC advertisement,pp9–11;diagnostic correct-word speed only,not official marks'},practiceTarget:true,fixedWindow:true,requireFullDuration:true}}},
  ],
};
