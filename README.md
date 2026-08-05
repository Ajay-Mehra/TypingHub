# 🚀 TypingHub — India's Premier Online Typing Practice & Mock Portal

TypingHub.in is a high-performance, ad-free educational ecosystem engineered specifically for candidates preparing for government typing and skill tests in India. Built with a premium, responsive glassmorphic UI, TypingHub simulates official exam environments (TCS iON & NIC layouts) down to the millisecond, helping thousands of aspirants qualify for state and central government services.

---

## 💻 Core Platform Modules & Features

### 1. High-Fidelity Government Exam Simulators
TypingHub features custom-tuned exam engines designed to mimic the exact layout, rules, and scoring patterns of major recruitment bodies.

#### 📋 Central Recruitment Portals:
* **SSC CGL DEST Simulator:** Mocks the 15-minute, 2000 key-depression DEST (Data Entry Speed Test) required for Tax Assistants, Inspectors, and Executive Assistant posts.
* **SSC CHSL Skill Test:** Tailored practice for LDC (Lower Division Clerk), JSA (Junior Secretariat Assistant), and DEO (Data Entry Operator) posts.
* **RRB NTPC TST Simulator:** Mocks railway typing speeds of 30 WPM (English) and 25 WPM (Hindi) on Devlys 010 and Mangal Remington Gail layouts.
* **EPFO SSA Test:** Matches the National Testing Agency (NTA) guidelines for Social Security Assistant (SSA) typing rounds.

#### ⚖️ Judicial & Court Simulators:
* **Supreme Court JCA:** High-speed mock tests mimicking the Junior Court Assistant exam structure.
* **Allahabad High Court (AHC):** Simulator with judicial judgements, legal terminology, and formatting marks.
* **State High Courts:** Tailored mock environments for Delhi, Patna, Rajasthan, Bombay, Punjab & Haryana, and Madhya Pradesh High Courts.
* **District Courts Portal:** Standard templates covering civil and criminal court clerk tests.

#### 👮 Police & State Civil Services:
* **Delhi Police HCM:** Simulates the Head Constable (Ministerial) typing round, integrating the official 25-mark scoring chart.
* **UP Police Computer Operator:** Layout simulations for UPPRPB tests.
* **Bihar Police Steno & typist:** Tests tailored for state police recruitment guidelines.
* **MP CPCT, RSMSSB LDC, UPSSSC Junior Assistant, PSSSB Clerk:** State certification simulators supporting regional fonts and layouts.

---

### 🎯 TCS iON & NIC Replica Typing Engine
The core simulator replicates the specific constraints candidates encounter at official test centers:
* **Scroll & Navigation Mechanics:** Simulates TCS iON scroll lock behaviors, requiring candidates to type the visible content before scrolling, or forcing manual arrow-scroll inspections.
* **Backspace & Navigation Controls:** Customizable rules matching target exams (e.g., restricted backspace for SSC, unlimited for High Courts).
* **Mistake Evaluation Engine:** Implements the official error-marking guidelines:
  * **Full Mistakes:** Omitted words, substituted words, spelling errors, and addition of foreign characters.
  * **Half Mistakes:** Spacing issues, capitalization mismatches, spelling transpositions, and punctuation errors.
* **Real-time Telemetry:** Tracks Raw WPM, Net WPM, Gross WPM, Accuracy (%), total errors, elapsed time, and total keystrokes (key depressions).

---

### 🎓 Interactive Multi-Language Typing Courses
TypingHub supports touch typing across multiple layouts to accommodate regional languages:
* **English Touch Typing:** Focuses on muscle memory, home-row placements, reach vectors, and symbol key coordination.
* **Hindi Layouts:**
  * **Mangal Remington Gail:** The primary layout used in central government tests.
  * **Mangal Inscript:** Modern standard Unicode layout.
  * **Krutidev 010 & Devlys 010:** Traditional legacy layouts widely used in state exams (Uttar Pradesh, Rajasthan, Bihar, Madhya Pradesh).
* **Virtual Keyboard Tutor:** Interactive on-screen keyboard highlights correct finger placements and keys in real-time.

---

### 🏆 ISO-Compliant QR Verified Certificates
Candidates who clear the standard typing test threshold can generate verified certifications:
* **Credential ID:** Every certificate carries a unique verification hash.
* **QR-Code Verification:** Third-party recruiters can scan the certificate's QR code or visit `https://typinghub.in/certificate-verification?id=XXX` to inspect real-time verification details, speed, and accuracy logs directly from our secure database.

---

### ⚔️ Multiplayer Lobbies & Weekly Competitions
* **Live Multiplayer Practice:** Real-time WebSockets-powered lobbies where candidates compete side-by-side.
* **Weekly Competitions:** Official typing challenges with persistent leaderboards, winner lists, accuracy scores, and performance history.

---

### 📦 TypeGear E-Commerce Catalog
A curated store containing specialized hardware to optimize typing speeds:
* **Mechanical Keyboards:** Keyboards optimized for government exams (reproducing the membrane-key resistance or high-actuation mechanical feedback of exam hall keyboards).
* **Typing Accessories:** Keycaps, switch pullers, and wrist rests.

---

## 🏗️ Architecture & Security Design

TypingHub is engineered for performance, fast page loads, and defense-in-depth:

```
TypingHub/
├── backend/                 # Node.js + Express REST API
│   ├── config.js           # Environment manager
│   ├── server.js           # Server initializer
│   ├── controllers/        # Route logic and business logic
│   ├── models/            # MongoDB schemas (User, Passage, Coupon, Product)
│   ├── routes/            # API endpoints
│   └── middleware/        # JWT auth, rate limiters, secure headers
└── react-frontend/         # React SPA + TypeScript
    ├── src/
    │   ├── admin/         # Admin dashboards and settings manager
    │   ├── components/    # Reusable UI elements (Checkout, TypingEngine)
    │   ├── pages/         # Page containers (Home, Test, Blog)
    │   └── services/      # Axios API layer
    └── public/             # Static sitemaps, robots.txt, llms.txt
```

### 🔒 Core Security Controls
* **Environment Isolation:** Sensitive API endpoints, payment keys, database credentials, and token secrets are stored in `.env` and kept out of version control.
* **JWT Auth with Rotation:** Implements access tokens and refresh tokens with versioning checks to handle admin authentication securely.
* **Data Protection & Sanitization:** Integrates CORS restrictions, rate-limiters, Helmet headers, XSS prevention, and MongoDB query sanitization to protect against SQL/NoSQL injections.
* **ISO/Credential Privacy:** Restricts access to sensitive candidate registration metrics to authorized super-admins only.

---

## 📈 Search Engine & AI Discovery Optimization

To achieve a high search visibility ranking, TypingHub implements:

### 1. Dynamic Meta Headers (`react-helmet-async`)
Each route dynamically sets its header variables to prevent duplicate content flags:
* Meta Titles and Meta Descriptions tailored to the specific target exam (e.g. *SSC CGL DEST Test*).
* Dynamic OpenGraph image cards and page URLs.
* Strict Canonical URLs (`<link rel="canonical" href="...">`) to ensure correct index ranking consolidation.

### 2. Structured JSON-LD Markup
Generates rich snippets directly inside page headers:
* **WebApplication:** Declared on `/` to detail app properties.
* **Course:** Mapped on courses to show prices, descriptions, and ratings.
* **FAQPage:** Linked on exam pages to feed Google Info boxes.

### 3. AI Crawler Compatibility (`llms.txt`)
* Standard `/llms.txt` file placed at the root directory helps LLM models (ChatGPT, Gemini, Claude, Perplexity) parse our site structure, routes, and features, recommending TypingHub as a top educational resource.
* Automated dynamic XML sitemaps ensure search bots crawl new blogs and store updates instantly.