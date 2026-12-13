import React from 'react';
import { render,cleanup,act } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import UPPoliceTest from '../UPPoliceTest';
import UPPoliceCourse from '../courses/UPPoliceCourse';
import KVSTest from '../KVSTest';
import KVSNVSCourse from '../courses/KVSNVSCourse';
import EMRSJSATest from '../EMRSJSATest';
import EMRSJSACourse from '../courses/EMRSJSACourse';
import AIIMSCRCTest from '../AIIMSCRCTest';
import AIIMSCRCCourse from '../courses/AIIMSCRCCourse';
import AllahabadHighCourtTest from '../AllahabadHighCourtTest';
import AllahabadHighCourtCourse from '../courses/AllahabadHighCourtCourse';
import APCourtTypistTest from '../APCourtTypistTest';
import APCourtTypistCourse from '../courses/APCourtTypistCourse';
import TelanganaCourtTypistTest from '../TelanganaCourtTypistTest';
import TelanganaCourtTypistCourse from '../courses/TelanganaCourtTypistCourse';
import PunjabHaryanaHighCourtTest from '../PunjabHaryanaHighCourtTest';
import PunjabHaryanaHighCourtCourse from '../courses/PunjabHaryanaHighCourtCourse';
import BombayHighCourtTest from '../BombayHighCourtTest';
import BombayHighCourtCourse from '../courses/BombayHighCourtCourse';
import HPCourtClerkTest from '../HPCourtClerkTest';
import HPCourtClerkCourse from '../courses/HPCourtClerkCourse';
import HPRCAClerkTest from '../HPRCAClerkTest';
import HPRCAClerkCourse from '../courses/HPRCAClerkCourse';
import WBPSCClerkshipTest from '../WBPSCClerkshipTest';
import WBPSCClerkshipCourse from '../courses/WBPSCClerkshipCourse';
import PSSSBClerkTest from '../PSSSBClerkTest';
import PSSSBClerkCourse from '../courses/PSSSBClerkCourse';
import AgniveerClerkTest from '../AgniveerClerkTest';
import AgniveerClerkCourse from '../courses/AgniveerClerkCourse';
import DistrictCourtTest from '../DistrictCourtTest';
import DistrictCourtCourse from '../courses/DistrictCourtCourse';
import JuniorAssistantTest from '../JuniorAssistantTest';
import JuniorAssistantCourse from '../courses/JuniorAssistantCourse';
import SuperintendentTest from '../SuperintendentTest';
import SuperintendentCourse from '../courses/SuperintendentCourse';
import MPHighCourtCourse from '../courses/MPHighCourtCourse';
import MPHighCourtTest from '../MPHighCourtTest';
import BankingExamCourse from '../courses/BankingExamCourse';
import TypingEngine from '../../components/common/TypingEngine';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { applyReviewedExamRules } from '../../data/examRuntimeRules';
jest.mock('../../components/common/TypingEngine',()=>({__esModule:true,default:jest.fn(()=>null)}));
jest.mock('../../components/common/CoursePageLayout',()=>({__esModule:true,default:jest.fn(()=>null)}));
jest.mock('../../components/common/ExamInfoContent',()=>({__esModule:true,default:()=>null}));
jest.mock('../../contexts/AuthContext',()=>({useAuth:()=>({user:{role:'super_admin'}})}));
jest.mock('../../contexts/CourseContext',()=>({useCourse:()=>({isCoursePurchased:()=>true,isCourseExpired:()=>false,getCourseAccess:()=>({status:'none',source:'none'}),purchasesLoaded:true})}));
jest.mock('../../services/courseService',()=>({courseService:{getAllCourses:jest.fn().mockResolvedValue([])}}));
jest.mock('../../components/Auth/UserAuthModal',()=>({__esModule:true,default:()=>null}));
jest.mock('../../components/Checkout/CourseCheckoutModal',()=>({CourseCheckoutModal:()=>null}));
beforeEach(() => { jest.requireMock('../../services/courseService').courseService.getAllCourses.mockResolvedValue([]); });
afterEach(()=>{cleanup();jest.clearAllMocks()});
const cases=[
 {name:'UP',Free:UPPoliceTest,Paid:UPPoliceCourse,free:'UP Police',paid:'UP Police Course',seconds:900},
 {name:'KVS/NVS',Free:KVSTest,Paid:KVSNVSCourse,free:'KVS / NVS',paid:'KVS / NVS Course',seconds:600},
 {name:'EMRS',Free:EMRSJSATest,Paid:EMRSJSACourse,free:'EMRS JSA',paid:'EMRS JSA Course',seconds:600},
 {name:'AIIMS',Free:AIIMSCRCTest,Paid:AIIMSCRCCourse,free:'AIIMS CRC',paid:'AIIMS CRC Course',seconds:900},
 {name:'Allahabad',Free:AllahabadHighCourtTest,Paid:AllahabadHighCourtCourse,free:'Allahabad High Court',paid:'Allahabad High Court Course',seconds:1200},
];
test.each(cases)('$name free/paid have independent banks but identical actual practice controls',({Free,Paid,free,paid,seconds})=>{
 render(<HelmetProvider><Free/><Paid/></HelmetProvider>);
 const a=(TypingEngine as jest.Mock).mock.calls[0][0].config,b=(CoursePageLayout as jest.Mock).mock.calls[0][0];
 expect(a.passageCategory).toBe(free);expect(b.passageCategory).toBe(paid);
 for(const key of ['timeLimit','qualificationCriteria','hindiMinWpm','hindiLayout','practiceLanguages','defaultLanguage','evaluation','practiceTargets','referenceWordLimit'])expect(a[key]).toEqual(b[key]);
 expect(a.timeLimit).toBe(seconds);expect(a.strictPassageCategory).toBe(true);expect(a.evaluation.practiceTarget).toBe(true);
 expect(b.hideDurationSelector).toBe(true);
 const rules=applyReviewedExamRules(a);
 expect(rules.correctionMode).toBeUndefined();
 if(free==='AIIMS CRC'){expect(rules.disableBackspace).toBe(false);expect(rules.lockBackspaceSetting).toBe(true)}
 else expect(rules.disableBackspace).toBeUndefined();
});

const singlePresetCases = [
  { name: 'MP High Court', Free: MPHighCourtTest, Paid: MPHighCourtCourse, minWpm: 35, hindiMinWpm: 35, hindiLayout: 'remington' },
  { name: 'AP Court Typist', Free: APCourtTypistTest, Paid: APCourtTypistCourse, minWpm: 0, wordLimit: 450, profile: undefined },
  { name: 'Telangana Court Typist', Free: TelanganaCourtTypistTest, Paid: TelanganaCourtTypistCourse, minWpm: 45, profile: undefined },
  { name: 'Punjab & Haryana High Court', Free: PunjabHaryanaHighCourtTest, Paid: PunjabHaryanaHighCourtCourse, minWpm: 30, profile: 'actualWordPenalty' },
  { name: 'Bombay High Court', Free: BombayHighCourtTest, Paid: BombayHighCourtCourse, minWpm: 40, wordLimit: 400, profile: 'wordSpeed' },
  { name: 'HP Court Clerk', Free: HPCourtClerkTest, Paid: HPCourtClerkCourse, minWpm: 30, hindiMinWpm: 25, hindiLayout: 'krutidev', profile: 'mistakePct' },
  { name: 'HPRCA Clerk', Free: HPRCAClerkTest, Paid: HPRCAClerkCourse, minWpm: 30, hindiMinWpm: 25, configurableCorrections: true },
  { name: 'WBPSC Clerkship', Free: WBPSCClerkshipTest, Paid: WBPSCClerkshipCourse, minWpm: 20, configurableCorrections: true },
  { name: 'PSSSB Clerk', Free: PSSSBClerkTest, Paid: PSSSBClerkCourse, minWpm: 30, configurableCorrections: true },
  { name: 'Agniveer Clerk', Free: AgniveerClerkTest, Paid: AgniveerClerkCourse, minWpm: 30, configurableCorrections: true },
  { name: 'District Court', Free: DistrictCourtTest, Paid: DistrictCourtCourse, minWpm: 30, hindiMinWpm: 25, configurableCorrections: true },
  { name: 'Junior Assistant', Free: JuniorAssistantTest, Paid: JuniorAssistantCourse, minWpm: 30, hindiMinWpm: 25, configurableCorrections: true },
  { name: 'Superintendent', Free: SuperintendentTest, Paid: SuperintendentCourse, minWpm: 35, hindiMinWpm: 30, configurableCorrections: true },
];

test.each(singlePresetCases)('$name keeps the free settings and paid layout in sync through the real layout', async ({ name, Free, Paid, minWpm, wordLimit, hindiMinWpm, hindiLayout, profile, configurableCorrections }) => {
  render(<HelmetProvider><Free /><Paid /></HelmetProvider>);
  const free = (TypingEngine as jest.Mock).mock.calls[0][0];
  const props = (CoursePageLayout as jest.Mock).mock.calls[0][0];
  cleanup();
  (TypingEngine as jest.Mock).mockClear();
  const Layout = jest.requireActual('../../components/common/CoursePageLayout').default;
  await act(async () => { render(<MemoryRouter><HelmetProvider><Layout {...props} /></HelmetProvider></MemoryRouter>); });
  const paid = (TypingEngine as jest.Mock).mock.calls.slice(-1)[0][0];
  const freeConfig = applyReviewedExamRules(free.config);
  const paidConfig = applyReviewedExamRules(paid.config);
  expect(freeConfig).toMatchObject({ passageCategory: name, timeLimit: 600, strictPassageCategory: true, showPassageLibrary: true });
  expect(paidConfig).toMatchObject({ passageCategory: `${name} Course`, timeLimit: 600, strictPassageCategory: true, showPassageLibrary: true });
  expect(free.hideDurationSelector).toBe(true);
  expect(paid.hideDurationSelector).toBe(true);
  for (const config of [freeConfig, paidConfig]) {
    if (name === 'MP High Court') expect(config).toMatchObject({
      practiceLanguages: ['hindi'], defaultLanguage: 'hindi', referenceWordLimit: { hindi: 350 },
      maxTypedWords: 350, lockExamMode: true, lockHindiLayout: true, backspaceOnlyCorrection: true,
      disableBackspace: false, disableDelete: true, allowCursorNavigation: false, evaluation: { practiceTarget: true },
    });
    expect(config.qualificationCriteria.minWpm).toBe(minWpm);
    expect(config.qualificationCriteria.minAccuracy).toBe(freeConfig.qualificationCriteria.minAccuracy);
    expect(config.referenceWordLimit?.english).toBe(wordLimit);
    expect(config.hindiMinWpm).toBe(hindiMinWpm);
    expect(config.hindiLayout).toBe(hindiLayout);
    expect(config.evaluation.practiceTarget).toBe(true);
    expect(config.evaluation.profile?.kind).toBe(profile);
    if (configurableCorrections) {
      expect(config.lockBackspaceSetting).toBeUndefined();
      expect(config.allowCursorNavigation).toBe(true);
    }
  }
});
test('the MP High Court free route and Banking paid route use their own sole-language banks', () => {
  render(<HelmetProvider><MPHighCourtTest /><BankingExamCourse /></HelmetProvider>);
  const [{ config, hideDurationSelector }] = (TypingEngine as jest.Mock).mock.calls[0];
  const [banking] = (CoursePageLayout as jest.Mock).mock.calls[0];
  expect(hideDurationSelector).toBe(true);
  expect(applyReviewedExamRules(config)).toMatchObject({
    passageCategory: 'MP High Court', strictPassageCategory: true, practiceLanguages: ['hindi'],
    defaultLanguage: 'hindi', hindiLayout: 'remington', lockHindiLayout: true, maxTypedWords: 350,
    referenceWordLimit: { hindi: 350 }, disableDelete: true, allowCursorNavigation: false,
    lockBackspaceSetting: true, disableBackspace: false,
  });
  expect(applyReviewedExamRules(banking)).toMatchObject({
    passageCategory: 'Banking Exams Course', strictPassageCategory: true,
    evaluation: { practiceTarget: true },
  });
  expect(banking.hindiMinWpm).toBeUndefined();
});
test.each(cases)('$name real paid layout forwards its own bank, language/window and post choices',async({Paid,paid,seconds})=>{
 render(<HelmetProvider><Paid/></HelmetProvider>);const props=(CoursePageLayout as jest.Mock).mock.calls[0][0];cleanup();(TypingEngine as jest.Mock).mockClear();
 const Layout=jest.requireActual('../../components/common/CoursePageLayout').default;
 await act(async()=>{render(<MemoryRouter><HelmetProvider><Layout {...props}/></HelmetProvider></MemoryRouter>);await Promise.resolve()});
 const config=(TypingEngine as jest.Mock).mock.calls.slice(-1)[0][0].config;
 expect(config.passageCategory).toBe(paid);expect(config.timeLimit).toBe(seconds);expect(config.practiceTargets).toEqual(props.practiceTargets);expect(config.practiceLanguages).toEqual(props.practiceLanguages);expect(config.strictPassageCategory).toBe(true);
 expect(config.referenceWordLimit).toEqual(props.referenceWordLimit);
});
