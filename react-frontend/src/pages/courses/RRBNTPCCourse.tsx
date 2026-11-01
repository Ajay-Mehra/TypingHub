import React from 'react';
import CoursePageLayout from '../../components/common/CoursePageLayout';
import { rrbNtpcData } from '../../data/examData/rrbNtpcData';
import { coursePassageTotal } from '../../utils/coursePassages';
import { RRB_NTPC_EVALUATION, RRB_NTPC_PRACTICE_CRITERIA } from '../../utils/rrbNtpcPractice';
import RRBCycleNotice from '../../components/common/RRBCycleNotice';

const RRBNTPCCourse: React.FC = () => {
  return (
    <CoursePageLayout
      courseId="rrb-ntpc"
      testName="RRB-NTPC CBTST Mock Test"
      timeLimit={600}
      passageCategory="RRB NTPC Course"
      hindiMinWpm={25}
      qualificationCriteria={RRB_NTPC_PRACTICE_CRITERIA}
      evaluation={RRB_NTPC_EVALUATION}
      recruitmentNotice={<RRBCycleNotice />}
      // The CBTST disables Backspace (CEN 06/2024), as on the free RRB NTPC test.
      disableBackspace
      lockBackspaceSetting
      examData={rrbNtpcData}
      seoTitle="RRB NTPC Typing Course — English & Hindi CBTST Practice | TypingHub"
      seoDescription={`RRB NTPC CBTST-style course for applicable earlier CENs: ${coursePassageTotal('rrb-ntpc')} English and Hindi practice passages, a 10-minute timer, retyping and allowance-style reports. Check the 2026 notification update before enrolling.`}
      canonicalPath="/courses/rrb-ntpc"
    />
  );
};

export default RRBNTPCCourse;
