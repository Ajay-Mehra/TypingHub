import React, { useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import TypingEngine from '../components/common/TypingEngine';
import ExamInfoContent from '../components/common/ExamInfoContent';
import { mpCpctData } from '../data/examData/mpCpctData';
import { examUniqueCopy } from '../data/examUniqueCopy';
import { MP_CPCT_EVALUATION, MP_CPCT_PRACTICE_CRITERIA } from '../utils/mpCpctPractice';

interface MPCPCTTestProps {
  defaultLanguage?: 'english' | 'hindi';
}

const MPCPCTTest: React.FC<MPCPCTTestProps> = ({ defaultLanguage }) => {
  const location = useLocation();
  const searchParams = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const isHindiParam = searchParams.get('lang') === 'hindi';
  const isHindiPath = location.pathname.includes('hindi');
  const activeDefaultLanguage: 'english' | 'hindi' = (defaultLanguage === 'hindi' || isHindiParam || isHindiPath) ? 'hindi' : 'english';

  const config = useMemo(() => ({
    testName: 'MP CPCT',
    timeLimit: 900,
    passageCategory: 'MP CPCT',
    hindiMinWpm: 20,
    qualificationCriteria: MP_CPCT_PRACTICE_CRITERIA,
    evaluation: MP_CPCT_EVALUATION,
    hindiLayout: 'remington' as const,
    showPassageLibrary: true,
    defaultLanguage: activeDefaultLanguage,
  }), [activeDefaultLanguage]);

  const pageData = useMemo(() => {
    const otherTest = isHindiPath
      ? { title: 'MP CPCT Typing Test', sub: 'English / 15 min', path: '/mp-cpct-test' }
      : { title: 'CPCT Hindi Typing Test', sub: 'Remington GAIL / 15 min', path: '/cpct-hindi-typing-test' };
    return {
      ...mpCpctData,
      ...(isHindiPath ? examUniqueCopy['cpct-hindi-typing-test'] : {}),
      relatedTests: [otherTest, ...(mpCpctData.relatedTests || []).filter(item => item.path !== '/ssc-cgl-test')],
    };
  }, [isHindiPath]);
  const { pageTitle, description: metaDesc } = examUniqueCopy[isHindiPath ? 'cpct-hindi-typing-test' : 'mp-cpct-test'];

  return (
    <div id={isHindiPath ? 'cpct-hindi-typing-test-page' : 'mp-cpct-test-page'}>
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={metaDesc} />
        <meta name="keywords" content="MP CPCT typing test, CPCT Hindi typing test 15 minutes, CPCT practice online free, Madhya Pradesh CPCT typing test software, MP CPCT Hindi English speed test" />
        <link rel="canonical" href={isHindiPath ? "https://typinghub.in/cpct-hindi-typing-test" : "https://typinghub.in/mp-cpct-test"} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={metaDesc} />
        <meta property="og:url" content={isHindiPath ? "https://typinghub.in/cpct-hindi-typing-test" : "https://typinghub.in/mp-cpct-test"} />
        <meta property="og:image" content="https://typinghub.in/images/og/exam-mp-cpct.jpg" />
        <meta property="og:type" content="website" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebPage",
          "name": isHindiPath ? "MP CPCT Hindi Typing Test 15 Minutes" : "MP CPCT Typing Test",
          "description": metaDesc,
          "url": isHindiPath ? "https://typinghub.in/cpct-hindi-typing-test" : "https://typinghub.in/mp-cpct-test"
        })}</script>
      </Helmet>
      <TypingEngine config={config} hideDurationSelector={true} />
      <ExamInfoContent data={pageData} />
    </div>
  );
};

export default MPCPCTTest;
