# TypingHub.in
### India's Premier Online Typing Practice, Exam Simulator & Certification Portal

[TypingHub.in](https://typinghub.in/) is a high-performance, ad-free educational ecosystem engineered specifically for candidates preparing for government typing and skill tests in India. Built with a premium, responsive glassmorphic UI, TypingHub simulates official exam environments (TCS iON & NIC layouts) down to the millisecond, helping thousands of aspirants qualify for central and state government recruitments.

---

### 🌐 Core Platform Links

[Home Portal](https://typinghub.in/) • [Online Typing Test](https://typinghub.in/typing-test) • [Custom Test Creator](https://typinghub.in/create-test) • [Interactive Typing Courses](https://typinghub.in/typing-course) • [Skill Certificate Test](https://typinghub.in/typing-certificate-test) • [Certificate Verification](https://typinghub.in/certificate-verification) • [Multiplayer Typing Races](https://typinghub.in/live-typing-test) • [Weekly Competition Leaderboards](https://typinghub.in/competition-results) • [TypeGear Hardware Store](https://typinghub.in/typegear) • [TypingHub Blog](https://typinghub.in/blog) • [About Us](https://typinghub.in/about-us) • [FAQ & Help Center](https://typinghub.in/faq)

---

### 💻 Government Exam Simulator Portal (TCS iON & NIC Replica)

TypingHub features custom-tuned exam engines designed to mimic the exact layout, rules, and scoring patterns of major recruitment bodies.

| Exam Category | Live Simulator Links |
| :--- | :--- |
| **Central Government** | [SSC CGL DEST](https://typinghub.in/ssc-cgl-test) • [SSC CHSL Skill Test](https://typinghub.in/ssc-chsl-test) • [RRB NTPC Simulator](https://typinghub.in/rrb-ntpc-test) • [EPFO SSA Test](https://typinghub.in/epfo-ssa-test) |
| **Judicial & High Courts** | [Supreme Court JCA](https://typinghub.in/supreme-court-jca-test) • [Junior Court Assistant](https://typinghub.in/junior-court-assistant-test) • [Allahabad High Court](https://typinghub.in/allahabad-high-court-test) • [Delhi High Court](https://typinghub.in/delhi-high-court-test) • [Patna High Court](https://typinghub.in/patna-high-court-test) • [Rajasthan High Court](https://typinghub.in/rajasthan-high-court-test) • [Bombay High Court](https://typinghub.in/bombay-high-court-test) • [Punjab & Haryana Court](https://typinghub.in/punjab-haryana-high-court-test) • [MP High Court](https://typinghub.in/mp-high-court-test) • [District Court Typist](https://typinghub.in/district-court-test) |
| **Police & State Exams** | [Delhi Police HCM](https://typinghub.in/delhi-police-hcm-test) • [UP Police Computer Op](https://typinghub.in/up-police-test) • [Bihar Police Steno](https://typinghub.in/bihar-police-test) • [MP CPCT Exam](https://typinghub.in/mp-cpct-test) • [RSMSSB LDC](https://typinghub.in/rsmssb-ldc-test) • [UPSSSC Junior Assistant](https://typinghub.in/upsssc-junior-assistant-test) • [PSSSB Clerk](https://typinghub.in/psssb-clerk-test) • [AIIMS CRC Mock](https://typinghub.in/aiims-crc-test) |

---

### 🎓 Interactive Multi-Language Typing Courses

TypingHub supports touch typing across multiple English and Hindi keyboard layouts to accommodate regional languages.

| Layout / Exam Focus | Interactive Training Courses |
| :--- | :--- |
| **Core Touch Typing** | [Complete Touch Typing Course](https://typinghub.in/courses/complete-typing-course) |
| **Exam-Specific Typing** | [SSC CGL DEST Course](https://typinghub.in/courses/ssc-cgl) • [SSC CHSL Course](https://typinghub.in/courses/ssc-chsl) • [RRB NTPC Course](https://typinghub.in/courses/rrb-ntpc) • [Junior Court Assistant Course](https://typinghub.in/courses/junior-court-assistant) • [Delhi Police HCM Course](https://typinghub.in/courses/delhi-police-hcm) • [EPFO SSA Course](https://typinghub.in/courses/epfo-ssa) • [Allahabad High Court Course](https://typinghub.in/courses/allahabad-high-court) • [UP Police Course](https://typinghub.in/courses/up-police) • [Bihar Police Course](https://typinghub.in/courses/bihar-police) • [AIIMS CRC Course](https://typinghub.in/courses/aiims-crc) • [MP CPCT Course](https://typinghub.in/courses/mp-cpct) • [KVS NVS Course](https://typinghub.in/courses/kvs-nvs) |

**Supported Layouts:**
- **English Layout**: QWERTY touch typing focus.
- **Hindi Layouts**: Mangal Remington Gail, Mangal Inscript, Krutidev 010, and Devlys 010.

---

### 🏗️ Technical Architecture

```
TypingHub/
├── backend/                 # Node.js + Express REST API
│   ├── config/            # System configurations
│   ├── controllers/        # Route logic and business logic
│   ├── middleware/        # JWT auth, rate limiters, secure headers
│   ├── models/            # MongoDB schemas
│   ├── routes/            # API endpoints
│   ├── scripts/           # Admin utilities and security scanners
│   ├── tests/             # In-memory and API integration tests
│   └── server.js           # Server initializer
└── react-frontend/         # React SPA + TypeScript
    ├── src/
    │   ├── admin/         # Admin dashboards and settings manager
    │   ├── components/    # Reusable UI elements (Checkout, TypingEngine)
    │   ├── pages/         # Page containers (Home, Test, Blog)
    │   └── services/      # Axios API layer
    └── public/             # Static sitemaps, robots.txt, llms.txt
```

#### 📂 Repository File Index for Developers:

| Module / Component | Code File Link |
| :--- | :--- |
| **Application Routing** | [react-frontend/src/App.tsx](file:///c:/Users/Sneha/Desktop/TypingHub.in/react-frontend/src/App.tsx) |
| **Frontend Homepage** | [react-frontend/src/pages/Home.tsx](file:///c:/Users/Sneha/Desktop/TypingHub.in/react-frontend/src/pages/Home.tsx) |
| **Typing Test Panel** | [react-frontend/src/pages/TypingTest.tsx](file:///c:/Users/Sneha/Desktop/TypingHub.in/react-frontend/src/pages/TypingTest.tsx) |
| **Backend Entry Server** | [backend/server.js](file:///c:/Users/Sneha/Desktop/TypingHub.in/backend/server.js) |
| **Database configuration** | [backend/config.js](file:///c:/Users/Sneha/Desktop/TypingHub.in/backend/config.js) |
| **Express Route Definitions** | [backend/routes/](file:///c:/Users/Sneha/Desktop/TypingHub.in/backend/routes/) |
| **Database Schemas** | [backend/models/](file:///c:/Users/Sneha/Desktop/TypingHub.in/backend/models/) |
| **Business Logic Controllers** | [backend/controllers/](file:///c:/Users/Sneha/Desktop/TypingHub.in/backend/controllers/) |

---

### 🔒 Security, Testing & Performance

- **Static Security Audits:** Integrates CORS restrictions, rate-limiters, Helmet headers, XSS prevention, and MongoDB query sanitization.
- **High-Speed Caching:** Node.js backend features in-memory TTL caching with wildcard pattern invalidation. Frontend utilizes queryCache client storage for smooth transitions.
- **Automated Testing Suite:** Verify database seed files, cache logic, and route statuses using the backend unit testing suite (`npm test`).
- **Visual Regression Checks:** Pre-configured visual alignment test mappings (BackstopJS) to capture rendering updates across mobile and desktop viewport baselines.

---

### 🧪 Installation & Setup Guide

#### 1. Setup Backend API:
```bash
cd backend
npm install
npm run dev
```

#### 2. Setup Frontend Client:
```bash
cd react-frontend
npm install
npm run dev
```