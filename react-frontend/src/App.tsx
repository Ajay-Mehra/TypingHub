import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate, useParams, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import Header from './components/Header/Header';
import Footer from './components/Footer/Footer';
import LoadingSpinner from './components/LoadingSpinner/LoadingSpinner';
import { AdminProvider } from './contexts/AdminContext';
import { AuthProvider } from './contexts/AuthContext';
import { CourseProvider } from './contexts/CourseContext';
import { DeleteRequestProvider } from './contexts/DeleteRequestContext';
import { TypingProvider } from './contexts/TypingContext';
import { CompetitionProvider } from './contexts/CompetitionContext';
import ScrollToTop from './components/ScrollToTop';
import ScrollToTopButton from './components/ScrollToTopButton';
import RouteAnalyticsTracker from './components/common/RouteAnalyticsTracker';
import CourseReferralCapture from './components/common/CourseReferralCapture';
import { ADMIN_DEPARTMENTS } from './admin/constants/departments';
import Home from './pages/Home';
import { keywordPageSlugs } from './data/keywordPages/slugs';
import { preloadKeywordData } from './data/keywordPages/loadKeywordData';

// Trust pages are split out of the Home bundle. When one is opened directly,
// index.tsx awaits preloadRoute() before the first render, so the crawler HTML
// is replaced by the real page rather than a spinner.
type PreloadablePage = { preload: () => Promise<void> };
const lazyWithPreload = <P extends object,>(factory: () => Promise<{ default: React.ComponentType<P> }>) => {
  let Loaded: React.ComponentType<P> | null = null;
  const LazyPage = lazy(factory);
  const Page: React.FC<P> = (props) => (Loaded ? <Loaded {...props} /> : <LazyPage {...props} />);
  return Object.assign(Page, {
    preload: () => factory().then((module) => { Loaded = module.default; })
  });
};

const AboutUs = lazyWithPreload(() => import('./pages/AboutUs'));
const ContactUs = lazyWithPreload(() => import('./pages/ContactUs'));
const PrivacyPolicy = lazyWithPreload(() => import('./pages/PrivacyPolicy'));
const TermsOfService = lazyWithPreload(() => import('./pages/TermsOfService'));
const FAQ = lazyWithPreload(() => import('./pages/FAQ'));
const Support = lazyWithPreload(() => import('./pages/Support'));

const PRELOAD_ROUTES: Record<string, PreloadablePage> = {
  '/about-us': AboutUs,
  '/contact-us': ContactUs,
  '/privacy-policy': PrivacyPolicy,
  '/terms-of-service': TermsOfService,
  '/faq': FAQ,
  '/support': Support
};

/** Resolves once the page for `pathname` can render without suspending; null when no preload applies. */
export const preloadRoute = (pathname: string): Promise<void> | null => {
  const page = PRELOAD_ROUTES[pathname.replace(/\/+$/, '') || '/'];
  const slug = pathname.replace(/^\/|\/+$/g, '');
  if (keywordPageSlugs.includes(slug)) {
    return Promise.all([KeywordTestPage.preload(), preloadKeywordData(slug)]).then(() => undefined).catch(() => undefined);
  }
  if (/^blog\/[^/]+$/.test(slug)) return IndividualBlog.preload().catch(() => undefined);
  return page?.preload().catch(() => undefined) || null;
};

const DepartmentGate = lazy(() => import('./admin/components/Dashboard/DepartmentGate'));

// Public pages retain their crawler snapshot until their route chunk is ready.
const TypingTest = lazyWithPreload(() => import('./pages/TypingTest'));
const HindiTypingTest = lazyWithPreload(() => import('./pages/HindiTypingTest'));
// One page per search intent (Hindi layout, English, test length, KDPH).
const KeywordTestPage = lazyWithPreload(() => import('./pages/KeywordTestPage'));
const SSCCGLTest = lazyWithPreload(() => import('./pages/SSCCGLTest'));
const SSCCHSLTest = lazyWithPreload(() => import('./pages/SSCCHSLTest'));
const RRBNTPCTest = lazyWithPreload(() => import('./pages/RRBNTPCTest'));
const TypingCertificateTest = lazyWithPreload(() => import('./pages/TypingCertificateTest'));
const JuniorAssistantTest = lazyWithPreload(() => import('./pages/JuniorAssistantTest'));
const SuperintendentTest = lazyWithPreload(() => import('./pages/SuperintendentTest'));
const KVSTest = lazyWithPreload(() => import('./pages/KVSTest'));
const DelhiPoliceHCMTest = lazyWithPreload(() => import('./pages/DelhiPoliceHCMTest'));
const EPFOSSATest = lazyWithPreload(() => import('./pages/EPFOSSATest'));
const RSMSSBLDCTest = lazyWithPreload(() => import('./pages/RSMSSBLDCTest'));
const UPSSSCJATest = lazyWithPreload(() => import('./pages/UPSSSCJATest'));
const MPCPCTTest = lazyWithPreload(() => import('./pages/MPCPCTTest'));
const PSSSBClerkTest = lazyWithPreload(() => import('./pages/PSSSBClerkTest'));
const DistrictCourtTest = lazyWithPreload(() => import('./pages/DistrictCourtTest'));
const SupremeCourtJCATest = lazyWithPreload(() => import('./pages/SupremeCourtJCATest'));
const DelhiHighCourtTest = lazyWithPreload(() => import('./pages/DelhiHighCourtTest'));
const PatnaHighCourtTest = lazyWithPreload(() => import('./pages/PatnaHighCourtTest'));
const RajasthanHighCourtTest = lazyWithPreload(() => import('./pages/RajasthanHighCourtTest'));
const PunjabHaryanaHighCourtTest = lazyWithPreload(() => import('./pages/PunjabHaryanaHighCourtTest'));
const MPHighCourtTest = lazyWithPreload(() => import('./pages/MPHighCourtTest'));
const BombayHighCourtTest = lazyWithPreload(() => import('./pages/BombayHighCourtTest'));
const CAPFHCMTest = lazyWithPreload(() => import('./pages/CAPFHCMTest'));
const DSSSBJJATest = lazyWithPreload(() => import('./pages/DSSSBJJATest'));
const DSSSBLDCTest = lazyWithPreload(() => import('./pages/DSSSBLDCTest'));
const HPRCAClerkTest = lazyWithPreload(() => import('./pages/HPRCAClerkTest'));
const HPCourtClerkTest = lazyWithPreload(() => import('./pages/HPCourtClerkTest'));
const TelanganaCourtTypistTest = lazyWithPreload(() => import('./pages/TelanganaCourtTypistTest'));
const APCourtTypistTest = lazyWithPreload(() => import('./pages/APCourtTypistTest'));
const CSIRJSATest = lazyWithPreload(() => import('./pages/CSIRJSATest'));
const EMRSJSATest = lazyWithPreload(() => import('./pages/EMRSJSATest'));
const WBPSCClerkshipTest = lazyWithPreload(() => import('./pages/WBPSCClerkshipTest'));
const UKSSSCJATest = lazyWithPreload(() => import('./pages/UKSSSCJATest'));
const MPPoliceASITest = lazyWithPreload(() => import('./pages/MPPoliceASITest'));
const BSSCInterLevelTest = lazyWithPreload(() => import('./pages/BSSCInterLevelTest'));
const AgniveerClerkTest = lazyWithPreload(() => import('./pages/AgniveerClerkTest'));
const ExamWiseTest = lazyWithPreload(() => import('./pages/ExamWiseTest'));
const CreateTest = lazyWithPreload(() => import('./pages/CreateTest'));
const CustomTypingTest = lazyWithPreload(() => import('./pages/CustomTypingTest'));
const TypingCourseLanding = lazyWithPreload(() => import('./pages/TypingCourseLanding'));
const Certificate = lazyWithPreload(() => import('./pages/Certificate'));
const Blog = lazyWithPreload(() => import('./pages/Blog'));
const TypeGear = lazyWithPreload(() => import('./pages/TypeGear'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const IndividualBlog = lazyWithPreload(() => import('./pages/IndividualBlog'));
const Declaration = lazyWithPreload(() => import('./pages/Declaration'));
const RefundPolicy = lazyWithPreload(() => import('./pages/RefundPolicy'));
const PhotoCredits = lazyWithPreload(() => import('./pages/PhotoCredits'));
const UserDashboard = lazy(() => import('./components/UserDashboard/UserDashboard'));
const TypingLevelPractice = lazyWithPreload(() => import('./pages/TypingLevelPractice'));
const TypingEnginePractice = lazyWithPreload(() => import('./pages/TypingEnginePractice'));
const LiveTypingTest = lazyWithPreload(() => import('./pages/LiveTypingTest'));
const NotFound = lazy(() => import('./pages/NotFound'));
const ApiDocs = lazyWithPreload(() => import('./pages/ApiDocs'));
const UPPoliceTest = lazyWithPreload(() => import('./pages/UPPoliceTest'));
const BiharPoliceTest = lazyWithPreload(() => import('./pages/BiharPoliceTest'));
const AIIMSCRCTest = lazyWithPreload(() => import('./pages/AIIMSCRCTest'));
const AllahabadHighCourtTest = lazyWithPreload(() => import('./pages/AllahabadHighCourtTest'));
const LiveExamTest = lazy(() => import('./pages/LiveExamTest'));
const CertificateVerification = lazyWithPreload(() => import('./pages/CertificateVerification'));
const CompetitionTypingTest = lazyWithPreload(() => import('./pages/CompetitionTypingTest'));
const CompetitionResults = lazyWithPreload(() => import('./pages/CompetitionResults'));

// Course Pages
const SSCCGLCourse = lazy(() => import('./pages/courses/SSCCGLCourse'));
const SSCCHSLCourse = lazy(() => import('./pages/courses/SSCCHSLCourse'));
const RRBNTPCCourse = lazy(() => import('./pages/courses/RRBNTPCCourse'));
const CompleteTypingCourse = lazy(() => import('./pages/courses/CompleteTypingCourse'));
const CompleteTypingCourseLevel = lazy(() => import('./pages/courses/CompleteTypingCourseLevel'));
const CoursePractice = lazy(() => import('./pages/courses/CoursePractice'));
const JuniorCourtAssistantCourse = lazy(() => import('./pages/courses/JuniorCourtAssistantCourse'));
const JuniorAssistantCourse = lazy(() => import('./pages/courses/JuniorAssistantCourse'));
const SuperintendentCourse = lazy(() => import('./pages/courses/SuperintendentCourse'));
const UPPoliceCourse = lazy(() => import('./pages/courses/UPPoliceCourse'));
const BiharPoliceCourse = lazy(() => import('./pages/courses/BiharPoliceCourse'));
const AIIMSCRCCourse = lazy(() => import('./pages/courses/AIIMSCRCCourse'));
const AllahabadHighCourtCourse = lazy(() => import('./pages/courses/AllahabadHighCourtCourse'));
const DelhiPoliceHCMCourse = lazy(() => import('./pages/courses/DelhiPoliceHCMCourse'));
const EPFOSSACourse = lazy(() => import('./pages/courses/EPFOSSACourse'));
const KVSNVSCourse = lazy(() => import('./pages/courses/KVSNVSCourse'));
const MPCPCTCourse = lazy(() => import('./pages/courses/MPCPCTCourse'));
const BankingExamCourse = lazy(() => import('./pages/courses/BankingExamCourse'));
const CAPFHCMCourse = lazy(() => import('./pages/courses/CAPFHCMCourse'));
const DSSSBJJACourse = lazy(() => import('./pages/courses/DSSSBJJACourse'));
const DSSSBLDCCourse = lazy(() => import('./pages/courses/DSSSBLDCCourse'));
const HPRCAClerkCourse = lazy(() => import('./pages/courses/HPRCAClerkCourse'));
const HPCourtClerkCourse = lazy(() => import('./pages/courses/HPCourtClerkCourse'));
const TelanganaCourtTypistCourse = lazy(() => import('./pages/courses/TelanganaCourtTypistCourse'));
const APCourtTypistCourse = lazy(() => import('./pages/courses/APCourtTypistCourse'));
const CSIRJSACourse = lazy(() => import('./pages/courses/CSIRJSACourse'));
const EMRSJSACourse = lazy(() => import('./pages/courses/EMRSJSACourse'));
const WBPSCClerkshipCourse = lazy(() => import('./pages/courses/WBPSCClerkshipCourse'));
const RSMSSBLDCCourse = lazy(() => import('./pages/courses/RSMSSBLDCCourse'));
const UPSSSCJACourse = lazy(() => import('./pages/courses/UPSSSCJACourse'));
const PSSSBClerkCourse = lazy(() => import('./pages/courses/PSSSBClerkCourse'));
const DistrictCourtCourse = lazy(() => import('./pages/courses/DistrictCourtCourse'));
const DelhiHighCourtCourse = lazy(() => import('./pages/courses/DelhiHighCourtCourse'));
const PatnaHighCourtCourse = lazy(() => import('./pages/courses/PatnaHighCourtCourse'));
const RajasthanHighCourtCourse = lazy(() => import('./pages/courses/RajasthanHighCourtCourse'));
const PunjabHaryanaHighCourtCourse = lazy(() => import('./pages/courses/PunjabHaryanaHighCourtCourse'));
const BombayHighCourtCourse = lazy(() => import('./pages/courses/BombayHighCourtCourse'));
const MPHighCourtCourse = lazy(() => import('./pages/courses/MPHighCourtCourse'));
const UKSSSCJACourse = lazy(() => import('./pages/courses/UKSSSCJACourse'));
const MPPoliceASICourse = lazy(() => import('./pages/courses/MPPoliceASICourse'));
const BSSCInterLevelCourse = lazy(() => import('./pages/courses/BSSCInterLevelCourse'));
const AgniveerClerkCourse = lazy(() => import('./pages/courses/AgniveerClerkCourse'));
const Partners = lazyWithPreload(() => import('./pages/Partners'));
const AffiliateDashboard = lazy(() => import('./pages/AffiliateDashboard'));
const RequestCourse = lazy(() => import('./pages/RequestCourse'));



// No extra route is downloaded: index.tsx asks for only the directly opened page.
Object.assign(PRELOAD_ROUTES, {
  '/agniveer-clerk-test': AgniveerClerkTest,
  '/aiims-crc-test': AIIMSCRCTest,
  '/allahabad-high-court-test': AllahabadHighCourtTest,
  '/ap-court-typist-test': APCourtTypistTest,
  '/api-docs': ApiDocs,
  '/bihar-police-test': BiharPoliceTest,
  '/blog': Blog,
  '/bombay-high-court-test': BombayHighCourtTest,
  '/bssc-inter-level-test': BSSCInterLevelTest,
  '/capf-hcm-test': CAPFHCMTest,
  '/certificate': Certificate,
  '/certificate-verification': CertificateVerification,
  '/competition-results': CompetitionResults,
  '/competition-test': CompetitionTypingTest,
  '/create-test': CreateTest,
  '/cpct-hindi-typing-test': MPCPCTTest,
  '/csir-jsa-test': CSIRJSATest,
  '/custom-typing-test': CustomTypingTest,
  '/declaration': Declaration,
  '/delhi-high-court-test': DelhiHighCourtTest,
  '/delhi-police-hcm-test': DelhiPoliceHCMTest,
  '/district-court-test': DistrictCourtTest,
  '/dsssb-jja-test': DSSSBJJATest,
  '/dsssb-ldc-test': DSSSBLDCTest,
  '/emrs-jsa-test': EMRSJSATest,
  '/epfo-ssa-test': EPFOSSATest,
  '/exam-wise-test': ExamWiseTest,
  '/hindi-typing-test': HindiTypingTest,
  '/hp-court-clerk-test': HPCourtClerkTest,
  '/hprca-clerk-test': HPRCAClerkTest,
  '/junior-assistant-test': JuniorAssistantTest,
  '/kvs-nvs-test': KVSTest,
  '/live-typing-test': LiveTypingTest,
  '/mp-cpct-test': MPCPCTTest,
  '/mp-high-court-test': MPHighCourtTest,
  '/mp-police-asi-test': MPPoliceASITest,
  '/partners': Partners,
  '/patna-high-court-test': PatnaHighCourtTest,
  '/photo-credits': PhotoCredits,
  '/psssb-clerk-test': PSSSBClerkTest,
  '/punjab-haryana-high-court-test': PunjabHaryanaHighCourtTest,
  '/rajasthan-high-court-test': RajasthanHighCourtTest,
  '/refund-policy': RefundPolicy,
  '/rrb-ntpc-test': RRBNTPCTest,
  '/rsmssb-ldc-test': RSMSSBLDCTest,
  '/ssc-cgl-test': SSCCGLTest,
  '/ssc-chsl-test': SSCCHSLTest,
  '/superintendent-test': SuperintendentTest,
  '/supreme-court-jca-test': SupremeCourtJCATest,
  '/telangana-court-typist-test': TelanganaCourtTypistTest,
  '/typegear': TypeGear,
  '/typing-certificate-test': TypingCertificateTest,
  '/typing-course': TypingCourseLanding,
  '/typing-engine-practice': TypingEnginePractice,
  '/typing-level-practice': TypingLevelPractice,
  '/typing-test': TypingTest,
  '/uksssc-junior-assistant-test': UKSSSCJATest,
  '/up-police-test': UPPoliceTest,
  '/upsssc-junior-assistant-test': UPSSSCJATest,
  '/wbpsc-clerkship-test': WBPSCClerkshipTest,
});

// Admin Components
const AdminLoginPage = lazy(() => import('./admin/components/Login/LoginPage'));
const AdminResetPassword = lazy(() => import('./admin/components/Login/AdminResetPassword'));
const DepartmentHome = lazy(() => import('./admin/components/Dashboard/DepartmentHome'));
const PassageManagement = lazy(() => import('./admin/components/Dashboard/PassageManagement'));
const ExamCompetition = lazy(() => import('./admin/components/Dashboard/ExamCompetition'));
const ContentProducts = lazy(() => import('./admin/components/Dashboard/ContentProducts'));
const CourseCouponDepartment = lazy(() => import('./admin/components/Dashboard/CourseCouponDepartment'));
const AdminControl = lazy(() => import('./admin/components/Dashboard/AdminControl'));
const AdsAndNews = lazy(() => import('./admin/components/Dashboard/AdsAndNews'));
const AdminRequests = lazy(() => import('./admin/components/AdminRequests/AdminRequests'));
const DeleteRequests = lazy(() => import('./admin/components/DeleteRequests/DeleteRequests'));
const AssignedPassagesPage = lazy(() => import('./admin/components/Dashboard/AssignedPassagesPage'));
const SuperAdminAffiliate = lazy(() => import('./admin/components/Dashboard/SuperAdminAffiliate'));
const ProtectedRoute = lazy(() => import('./admin/components/ProtectedRoute/ProtectedRoute'));

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error,
      errorInfo: null
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    this.setState({
      error,
      errorInfo
    });

    const root = document.getElementById('root');
    if (root) {
      root.dataset.appError = error.message || error.toString();
    }

    if (process.env.NODE_ENV === 'development') {
      console.error('Error caught by boundary:', error);
      console.error('Component stack:', errorInfo.componentStack);
    }
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div style={{
          padding: '20px',
          textAlign: 'center',
          marginTop: '50px'
        }}>
          <h1>Something went wrong</h1>
          <p>We're sorry - we're working on getting this fixed as soon as we can.</p>
          <button
            onClick={() => {
              this.setState({ hasError: false });
              window.location.reload();
            }}
            style={{
              padding: '10px 20px',
              marginTop: '20px',
              border: 'none',
              borderRadius: '4px',
              backgroundColor: '#1976d2',
              color: 'white',
              cursor: 'pointer'
            }}
          >
            Try Again
          </button>
          {process.env.NODE_ENV === 'development' && this.state.error && (
            <pre style={{
              marginTop: '20px',
              padding: '20px',
              backgroundColor: '#f5f5f5',
              borderRadius: '4px',
              overflow: 'auto',
              textAlign: 'left'
            }}>
              {this.state.error.toString()}
              {this.state.errorInfo?.componentStack}
            </pre>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}

// Loading fallback component
const LoadingFallback = () => (
  <div className="loading-container">
    <LoadingSpinner />
    <p>Loading...</p>
  </div>
);

const RedirectToProducts = () => {
  const { slug } = useParams<{ slug: string }>();
  return <Navigate to={`/products/${slug}`} replace />;
};

// Automatically strips trailing slashes from subpaths (e.g. /ssc-chsl-test/ -> /ssc-chsl-test)
// to prevent duplicate URL crawling, redirect errors, and canonical conflicts in GSC.
const TrailingSlashNormalizer: React.FC = () => {
  const location = useLocation();
  if (location.pathname.length > 1 && location.pathname.endsWith('/')) {
    const cleanPath = location.pathname.replace(/\/+$/, '');
    return <Navigate to={`${cleanPath}${location.search}`} replace />;
  }
  return null;
};

const App = () => {
  React.useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hostname.startsWith('www.')) {
      const cleanHost = window.location.hostname.replace(/^www\./, '');
      window.location.replace(`https://${cleanHost}${window.location.pathname}${window.location.search}`);
    }
  }, []);

  return (
    <ErrorBoundary>
      <HelmetProvider>
        <Suspense fallback={<LoadingFallback />}>
          <AuthProvider>
            <CourseProvider>
              <AdminProvider>
                <DeleteRequestProvider>
                  <TypingProvider>
                    <CompetitionProvider>
                    <div className="app">
                      {/* A first menu tap hydrates navigation on its own,
                          rather than synchronously hydrating the whole Home. */}
                      <Header />
                      <main>
                        <TrailingSlashNormalizer />
                        <ScrollToTop />
                        <RouteAnalyticsTracker />
                        <CourseReferralCapture />
                        <Routes>
                          <Route path="/" element={<Home />} />
                          <Route path="/typing-test" element={<TypingTest />} />
                          <Route path="/hindi-typing-test" element={<HindiTypingTest />} />
                          {keywordPageSlugs.map((slug: string) => (
                            <Route key={slug} path={`/${slug}`} element={<KeywordTestPage key={slug} slug={slug} />} />
                          ))}
                          <Route path="/ssc-cgl-test" element={<SSCCGLTest />} />
                          <Route path="/ssc-chsl-test" element={<SSCCHSLTest />} />
                          <Route path="/rrb-ntpc-test" element={<RRBNTPCTest />} />
                          <Route path="/typing-certificate-test" element={<TypingCertificateTest />} />
                          <Route path="/junior-court-assistant-test" element={<Navigate to="/supreme-court-jca-test" replace />} />
                          <Route path="/junior-assistant-test" element={<JuniorAssistantTest />} />
                          <Route path="/superintendent-test" element={<SuperintendentTest />} />
                          <Route path="/kvs-nvs-test" element={<KVSTest />} />
                          <Route path="/delhi-police-hcm-test" element={<DelhiPoliceHCMTest />} />
                          <Route path="/epfo-ssa-test" element={<EPFOSSATest />} />
                          <Route path="/rsmssb-ldc-test" element={<RSMSSBLDCTest />} />
                          <Route path="/upsssc-junior-assistant-test" element={<UPSSSCJATest />} />
                          <Route path="/mp-cpct-test" element={<MPCPCTTest />} />
                          <Route path="/cpct-hindi-typing-test" element={<MPCPCTTest defaultLanguage="hindi" />} />
                          <Route path="/cpct-typing-test" element={<Navigate to="/mp-cpct-test" replace />} />
                          <Route path="/mangal-to-kruti-dev-converter" element={<Navigate to="/unicode-to-kruti-dev-converter" replace />} />
                          <Route path="/mangal-to-kruti" element={<Navigate to="/unicode-to-kruti-dev-converter" replace />} />
                          <Route path="/kruti-dev-to-mangal-converter" element={<Navigate to="/kruti-dev-to-unicode-converter" replace />} />
                          <Route path="/kruti-to-mangal" element={<Navigate to="/kruti-dev-to-unicode-converter" replace />} />
                          <Route path="/psssb-clerk-test" element={<PSSSBClerkTest />} />
                          <Route path="/district-court-test" element={<DistrictCourtTest />} />
                          <Route path="/supreme-court-jca-test" element={<SupremeCourtJCATest />} />
                          <Route path="/delhi-high-court-test" element={<DelhiHighCourtTest />} />
                          <Route path="/patna-high-court-test" element={<PatnaHighCourtTest />} />
                          <Route path="/rajasthan-high-court-test" element={<RajasthanHighCourtTest />} />
                          <Route path="/punjab-haryana-high-court-test" element={<PunjabHaryanaHighCourtTest />} />
                          <Route path="/mp-high-court-test" element={<MPHighCourtTest />} />
                          <Route path="/bombay-high-court-test" element={<BombayHighCourtTest />} />
                          <Route path="/capf-hcm-test" element={<CAPFHCMTest />} />
                          <Route path="/dsssb-jja-test" element={<DSSSBJJATest />} />
                          <Route path="/dsssb-ldc-test" element={<DSSSBLDCTest />} />
                          <Route path="/hprca-clerk-test" element={<HPRCAClerkTest />} />
                          <Route path="/hp-court-clerk-test" element={<HPCourtClerkTest />} />
                          <Route path="/telangana-court-typist-test" element={<TelanganaCourtTypistTest />} />
                          <Route path="/ap-court-typist-test" element={<APCourtTypistTest />} />
                          <Route path="/csir-jsa-test" element={<CSIRJSATest />} />
                          <Route path="/emrs-jsa-test" element={<EMRSJSATest />} />
                          <Route path="/wbpsc-clerkship-test" element={<WBPSCClerkshipTest />} />
                          <Route path="/uksssc-junior-assistant-test" element={<UKSSSCJATest />} />
                          <Route path="/mp-police-asi-test" element={<MPPoliceASITest />} />
                          <Route path="/bssc-inter-level-test" element={<BSSCInterLevelTest />} />
                          <Route path="/agniveer-clerk-test" element={<AgniveerClerkTest />} />
                          <Route path="/exam-wise-test" element={<ExamWiseTest />} />
                          <Route path="/create-test" element={<CreateTest />} />
                          <Route path="/create-test/testing" element={<Navigate to="/create-test" replace />} />
                          <Route path="/custom-typing-test" element={<CustomTypingTest />} />
                          <Route path="/typing-course" element={<TypingCourseLanding />} />
                          <Route path="/certificate" element={<Certificate />} />
                          <Route path="/certificate-verification" element={<CertificateVerification />} />
                          <Route path="/blog" element={<Blog />} />
                          <Route path="/typegear" element={<TypeGear />} />
                          <Route path="/typing-essential" element={<Navigate to="/typegear" replace />} />
                          <Route path="/products" element={<Navigate to="/typegear" replace />} />
                          <Route path="/products/:slug" element={<ProductDetail />} />
                          <Route path="/product/:slug" element={<RedirectToProducts />} />
                          <Route path="/typegear/product/:slug" element={<RedirectToProducts />} />
                          <Route path="/blog/preview" element={<IndividualBlog />} />
                          <Route path="/blog/:id" element={<IndividualBlog />} />
                          <Route path="/about-us" element={<AboutUs />} />
                          <Route path="/declaration" element={<Declaration />} />
                          <Route path="/terms-of-service" element={<TermsOfService />} />
                          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                          <Route path="/refund-policy" element={<RefundPolicy />} />
                          <Route path="/photo-credits" element={<PhotoCredits />} />
                          <Route path="/contact-us" element={<ContactUs />} />
                          <Route path="/support" element={<Support />} />
                          <Route path="/faq" element={<FAQ />} />
                          <Route path="/faqs" element={<Navigate to="/faq" replace />} />
                          <Route path="/partners" element={<Partners />} />
                          <Route path="/affiliate" element={<AffiliateDashboard />} />
                          <Route path="/affiliate/dashboard" element={<AffiliateDashboard />} />
                          <Route path="/request-a-course" element={<RequestCourse />} />
                          <Route path="/docs" element={<ApiDocs />} />
                          <Route path="/developers" element={<ApiDocs />} />
                          <Route path="/api-docs" element={<ApiDocs />} />
                          
                          {/* Legacy 2025 HTML redirect routes for GSC / SEO validation */}
                          <Route path="/create-test.html" element={<Navigate to="/create-test" replace />} />
                          <Route path="/about-us.html" element={<Navigate to="/about-us" replace />} />
                          <Route path="/privacy-policy/typing-course-landing.html" element={<Navigate to="/typing-course" replace />} />
                          <Route path="/admin.html" element={<Navigate to="/admin-secret-9382xj" replace />} />

                          <Route path="/user/dashboard" element={<UserDashboard />} />
                          <Route path="/dashboard" element={<Navigate to="/user/dashboard" replace />} />
                          <Route path="/courses/ssc-cgl" element={<SSCCGLCourse />} />
                          <Route path="/courses/ssc-chsl" element={<SSCCHSLCourse />} />
                          <Route path="/courses/rrb-ntpc" element={<RRBNTPCCourse />} />
                          <Route path="/courses/complete-typing-course" element={<CompleteTypingCourse />} />
                          <Route path="/courses/complete-typing-course/level/:levelId" element={<CompleteTypingCourseLevel />} />
                          <Route path="/courses/complete-typing-course/:track/level/:levelId" element={<CompleteTypingCourseLevel />} />
                          <Route path="/courses/complete-typing-course/practice/:track" element={<CoursePractice />} />
                          <Route path="/courses/junior-court-assistant" element={<JuniorCourtAssistantCourse />} />
                          <Route path="/courses/junior-assistant" element={<JuniorAssistantCourse />} />
                          <Route path="/courses/superintendent" element={<SuperintendentCourse />} />
                          <Route path="/courses/up-police" element={<UPPoliceCourse />} />
                          <Route path="/courses/bihar-police" element={<BiharPoliceCourse />} />
                          <Route path="/courses/aiims-crc" element={<AIIMSCRCCourse />} />
                          <Route path="/courses/allahabad-high-court" element={<AllahabadHighCourtCourse />} />
                          <Route path="/courses/delhi-police-hcm" element={<DelhiPoliceHCMCourse />} />
                          <Route path="/courses/epfo-ssa" element={<EPFOSSACourse />} />
                          <Route path="/courses/kvs-nvs" element={<KVSNVSCourse />} />
                          <Route path="/courses/mp-cpct" element={<MPCPCTCourse />} />
                          <Route path="/courses/banking-exam" element={<BankingExamCourse />} />
                          <Route path="/courses/banking-exams" element={<BankingExamCourse />} />
                          <Route path="/courses/capf-hcm" element={<CAPFHCMCourse />} />
                          <Route path="/courses/dsssb-jja" element={<DSSSBJJACourse />} />
                          <Route path="/courses/dsssb-ldc" element={<DSSSBLDCCourse />} />
                          <Route path="/courses/hprca-clerk" element={<HPRCAClerkCourse />} />
                          <Route path="/courses/hp-court-clerk" element={<HPCourtClerkCourse />} />
                          <Route path="/courses/telangana-court-typist" element={<TelanganaCourtTypistCourse />} />
                          <Route path="/courses/ap-court-typist" element={<APCourtTypistCourse />} />
                          <Route path="/courses/csir-jsa" element={<CSIRJSACourse />} />
                          <Route path="/courses/emrs-jsa" element={<EMRSJSACourse />} />
                          <Route path="/courses/wbpsc-clerkship" element={<WBPSCClerkshipCourse />} />
                          <Route path="/courses/rsmssb-ldc" element={<RSMSSBLDCCourse />} />
                          <Route path="/courses/upsssc-ja" element={<UPSSSCJACourse />} />
                          <Route path="/courses/psssb-clerk" element={<PSSSBClerkCourse />} />
                          <Route path="/courses/district-court" element={<DistrictCourtCourse />} />
                          <Route path="/courses/delhi-high-court" element={<DelhiHighCourtCourse />} />
                          <Route path="/courses/patna-high-court" element={<PatnaHighCourtCourse />} />
                          <Route path="/courses/rajasthan-high-court" element={<RajasthanHighCourtCourse />} />
                          <Route path="/courses/punjab-haryana-high-court" element={<PunjabHaryanaHighCourtCourse />} />
                          <Route path="/courses/bombay-high-court" element={<BombayHighCourtCourse />} />
                          <Route path="/courses/mp-high-court" element={<MPHighCourtCourse />} />
                          <Route path="/courses/uksssc-ja" element={<UKSSSCJACourse />} />
                          <Route path="/courses/mp-police-asi" element={<MPPoliceASICourse />} />
                          <Route path="/courses/bssc-inter-level" element={<BSSCInterLevelCourse />} />
                          <Route path="/courses/agniveer-clerk" element={<AgniveerClerkCourse />} />
                          <Route path="/typing-level-practice" element={<TypingLevelPractice />} />
                          <Route path="/typing-engine-practice" element={<TypingEnginePractice />} />
                          <Route path="/live-typing-test" element={<LiveTypingTest />} />
                          <Route path="/up-police-test" element={<UPPoliceTest />} />
                          <Route path="/bihar-police-test" element={<BiharPoliceTest />} />
                          <Route path="/aiims-crc-test" element={<AIIMSCRCTest />} />
                          <Route path="/allahabad-high-court-test" element={<AllahabadHighCourtTest />} />
                          <Route path="/live-exam/:id" element={<LiveExamTest />} />
                          <Route path="/competition-test" element={<CompetitionTypingTest />} />
                          <Route path="/competition-results" element={<CompetitionResults />} />

                          {/* Admin Routes */}
                          <Route path="/admin-secret-9382xj" element={
                            <Suspense fallback={<LoadingFallback />}>
                              <AdminLoginPage />
                            </Suspense>
                          } />
                          {/* Link in the admin reset email; public, so it sits outside ProtectedRoute. */}
                          <Route path="/admin/reset-password/:token" element={
                            <Suspense fallback={<LoadingFallback />}>
                              <AdminResetPassword />
                            </Suspense>
                          } />
                          <Route
                            path="/admin/*"
                            element={
                              <Suspense fallback={<LoadingFallback />}>
                                <ProtectedRoute>
                                  <Routes>
                                    <Route path="dashboard" element={<DepartmentHome />} />
                                    <Route path="department/passage-management" element={<DepartmentGate department={ADMIN_DEPARTMENTS.PASSAGE_MANAGEMENT}><PassageManagement /></DepartmentGate>} />
                                    <Route path="department/exam-competition" element={<DepartmentGate department={ADMIN_DEPARTMENTS.EXAM_COMPETITION}><ExamCompetition /></DepartmentGate>} />
                                    <Route path="department/content-products" element={<DepartmentGate department={ADMIN_DEPARTMENTS.CONTENT_PRODUCTS}><ContentProducts /></DepartmentGate>} />
                                    <Route path="department/courses-coupons" element={<DepartmentGate department={ADMIN_DEPARTMENTS.COURSES_COUPONS}><CourseCouponDepartment /></DepartmentGate>} />
                                    <Route path="department/admin-control" element={<DepartmentGate department={ADMIN_DEPARTMENTS.ADMIN_CONTROL}><AdminControl /></DepartmentGate>} />
                                    <Route path="department/ads-news" element={<DepartmentGate department={ADMIN_DEPARTMENTS.ADS_NEWS}><AdsAndNews /></DepartmentGate>} />
                                    <Route path="affiliate-business" element={<SuperAdminAffiliate />} />
                                    <Route path="admin-requests" element={<DepartmentGate department={ADMIN_DEPARTMENTS.ADMIN_CONTROL}><AdminRequests /></DepartmentGate>} />
                                    <Route path="delete-requests" element={<DepartmentGate department={ADMIN_DEPARTMENTS.ADMIN_CONTROL}><DeleteRequests /></DepartmentGate>} />
                                    <Route path="assigned-passages" element={<DepartmentGate department={ADMIN_DEPARTMENTS.PASSAGE_MANAGEMENT}><AssignedPassagesPage /></DepartmentGate>} />
                                    <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
                                  </Routes>
                                </ProtectedRoute>
                              </Suspense>
                            }
                          />
                          {/* Legacy & Canonical Normalization Redirects */}
                          <Route path="/index.html" element={<Navigate to="/" replace />} />
                          <Route path="/home" element={<Navigate to="/" replace />} />

                          <Route path="*" element={<NotFound />} />
                        </Routes>
                      </main>
                      <Footer />
                      <ScrollToTopButton />
                    </div>
                  </CompetitionProvider>
                </TypingProvider>
              </DeleteRequestProvider>
            </AdminProvider>
          </CourseProvider>
        </AuthProvider>
        </Suspense>
      </HelmetProvider>
    </ErrorBoundary>
  );
};

export default App;
