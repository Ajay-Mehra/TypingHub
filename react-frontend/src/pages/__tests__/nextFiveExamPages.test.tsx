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

const courtCases = [
  { name: 'AP Court Typist', Free: APCourtTypistTest, Paid: APCourtTypistCourse, minWpm: 0, wordLimit: 450, profile: undefined },
  { name: 'Telangana Court Typist', Free: TelanganaCourtTypistTest, Paid: TelanganaCourtTypistCourse, minWpm: 45, profile: undefined },
  { name: 'Punjab & Haryana High Court', Free: PunjabHaryanaHighCourtTest, Paid: PunjabHaryanaHighCourtCourse, minWpm: 30, profile: 'actualWordPenalty' },
  { name: 'Bombay High Court', Free: BombayHighCourtTest, Paid: BombayHighCourtCourse, minWpm: 40, wordLimit: 400, profile: 'wordSpeed' },
  { name: 'HP Court Clerk', Free: HPCourtClerkTest, Paid: HPCourtClerkCourse, minWpm: 30, hindiMinWpm: 25, hindiLayout: 'krutidev', profile: 'mistakePct' },
];

test.each(courtCases)('$name keeps the free settings and paid layout in sync through the real layout', async ({ name, Free, Paid, minWpm, wordLimit, hindiMinWpm, hindiLayout, profile }) => {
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
    expect(config.qualificationCriteria.minWpm).toBe(minWpm);
    expect(config.referenceWordLimit?.english).toBe(wordLimit);
    expect(config.hindiMinWpm).toBe(hindiMinWpm);
    expect(config.hindiLayout).toBe(hindiLayout);
    expect(config.evaluation.practiceTarget).toBe(true);
    expect(config.evaluation.profile?.kind).toBe(profile);
  }
});
test.each(cases)('$name real paid layout forwards its own bank, language/window and post choices',async({Paid,paid,seconds})=>{
 render(<HelmetProvider><Paid/></HelmetProvider>);const props=(CoursePageLayout as jest.Mock).mock.calls[0][0];cleanup();(TypingEngine as jest.Mock).mockClear();
 const Layout=jest.requireActual('../../components/common/CoursePageLayout').default;
 await act(async()=>{render(<MemoryRouter><HelmetProvider><Layout {...props}/></HelmetProvider></MemoryRouter>);await Promise.resolve()});
 const config=(TypingEngine as jest.Mock).mock.calls.slice(-1)[0][0].config;
 expect(config.passageCategory).toBe(paid);expect(config.timeLimit).toBe(seconds);expect(config.practiceTargets).toEqual(props.practiceTargets);expect(config.practiceLanguages).toEqual(props.practiceLanguages);expect(config.strictPassageCategory).toBe(true);
 expect(config.referenceWordLimit).toEqual(props.referenceWordLimit);
});
