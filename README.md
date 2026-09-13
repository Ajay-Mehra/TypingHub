# TypingHub.in

<p align="center">
  <a href="https://typinghub.in"><img src="https://img.shields.io/badge/live-typinghub.in-0B5FFF?style=for-the-badge" alt="Live site" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Proprietary-B91C1C?style=for-the-badge" alt="Proprietary licence" /></a>
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=white" alt="React 18" />
  <img src="https://img.shields.io/badge/TypeScript-4.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Node-20-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node 20" />
  <img src="https://img.shields.io/badge/MongoDB-8-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
</p>

<p align="center">
  <strong>Independent typing practice for Indian government skill tests.</strong><br />
  Exam-pattern timers · English and Hindi layouts · SSC-style full/half error maths · optional paid courses · QR-verified practice certificates.
</p>

<p align="center">
  <a href="https://typinghub.in">Website</a> ·
  <a href="https://typinghub.in/exam-wise-test">Exam tests</a> ·
  <a href="https://typinghub.in/typing-course">Courses</a> ·
  <a href="https://typinghub.in/blog">Blog</a> ·
  <a href="https://typinghub.in/contact-us">Contact</a> ·
  <a href="LICENSE">Licence</a>
</p>

> [!CAUTION]
> **This repository is not open source.** The code, passages, scoring engine, and marks are proprietary. Cloning, forking, running, or extracting any part without a written licence from TypingHub.in is prohibited. See [`LICENSE`](LICENSE).

Not affiliated with SSC, Railways, any High Court, TCS iON, or NIC. This is practice software, not official examination software.

---

## Contents

- [What this is](#what-this-is)
- [Product surface](#product-surface)
- [Architecture](#architecture)
- [Repository layout](#repository-layout)
- [Local development](#local-development)
- [Tests](#tests)
- [Deployment](#deployment)
- [Security](#security)
- [Licence](#licence)
- [Disclaimer](#disclaimer)

---

## What this is

TypingHub.in is a production web application for candidates preparing for data-entry and typing skill tests used in Indian recruitment.

| Layer | Role |
| :--- | :--- |
| Practice tests | Timed English / Hindi attempts on exam-shaped passages |
| Scoring | Client engine: `alignText` → SSC full/half weights → gross/net WPM, accuracy, qualification |
| Courses | Catalog-priced entitlements (`expiresAt` stored at purchase; later price edits do not rewrite old access) |
| Certificates | Practice certificates with QR verification |
| Content | Blog, trust pages, exam hubs with crawler-visible HTML |

Competition prize scoring is recomputed on the server (`backend/utils/typingScore.js`) from typed text. It is a separate path from the SSC practice engine.

Layouts: English QWERTY; Hindi Mangal (Inscript / Remington Gail), Kruti Dev 010, Devlys 010.

---

## Product surface

**Public:** [Home](https://typinghub.in/) · [Typing test](https://typinghub.in/typing-test) · [Exam-wise](https://typinghub.in/exam-wise-test) · [Custom test](https://typinghub.in/create-test) · [Courses](https://typinghub.in/typing-course) · [Certificate test](https://typinghub.in/typing-certificate-test) · [Verify](https://typinghub.in/certificate-verification) · [Blog](https://typinghub.in/blog) · [About](https://typinghub.in/about-us) · [FAQ](https://typinghub.in/faq) · [Contact](https://typinghub.in/contact-us)

| Group | Practice URLs |
| :--- | :--- |
| Central | [SSC CGL DEST](https://typinghub.in/ssc-cgl-test) · [SSC CHSL](https://typinghub.in/ssc-chsl-test) · [RRB NTPC](https://typinghub.in/rrb-ntpc-test) · [EPFO SSA](https://typinghub.in/epfo-ssa-test) |
| Courts | [Supreme Court JCA](https://typinghub.in/supreme-court-jca-test) · [Junior Court Assistant](https://typinghub.in/junior-court-assistant-test) · [Allahabad HC](https://typinghub.in/allahabad-high-court-test) · [Delhi HC](https://typinghub.in/delhi-high-court-test) · [Patna HC](https://typinghub.in/patna-high-court-test) · [Rajasthan HC](https://typinghub.in/rajasthan-high-court-test) · [Bombay HC](https://typinghub.in/bombay-high-court-test) · [Punjab & Haryana HC](https://typinghub.in/punjab-haryana-high-court-test) · [MP HC](https://typinghub.in/mp-high-court-test) · [District court](https://typinghub.in/district-court-test) |
| Police / state | [Delhi Police HCM](https://typinghub.in/delhi-police-hcm-test) · [UP Police](https://typinghub.in/up-police-test) · [Bihar Police](https://typinghub.in/bihar-police-test) · [MP CPCT](https://typinghub.in/mp-cpct-test) · [RSMSSB LDC](https://typinghub.in/rsmssb-ldc-test) · [UPSSSC JA](https://typinghub.in/upsssc-junior-assistant-test) · [PSSSB Clerk](https://typinghub.in/psssb-clerk-test) · [AIIMS CRC](https://typinghub.in/aiims-crc-test) · [KVS/NVS](https://typinghub.in/kvs-nvs-test) |

---

## Architecture

```mermaid
flowchart LR
  Browser["Browser"] --> CF["Cloudflare"]
  CF --> Nginx["Nginx"]
  Nginx --> SPA["React SPA + prerender HTML"]
  Nginx --> API["Express :9501"]
  API --> Mongo["MongoDB"]
  SPA --> Engine["TypingEngine → useTypingTest"]
  Engine --> Align["alignText / sscFormulas / forensic report"]
```

| Piece | Stack |
| :--- | :--- |
| Frontend | React 18, TypeScript, Create React App (`react-scripts`) |
| Backend | Express, Mongoose, default port **9501** |
| Payments | Razorpay (courses and competition; catalog `discountedPrice` is authoritative at checkout) |
| Edge | Cloudflare + Nginx + PM2 |
| Build | CRA → `BUILD_PATH=build-next` → `scripts/publish-build.js` (assets first, then atomic HTML) |

Shared CSS: `src/index.css` imports design tokens and components. `.th-scope` pages also load `styles/th-system.css`.

Typing path:

```
Exam / course page
  → components/common/TypingEngine.tsx
  → hooks/useTypingTest.ts
  → typing/alignText.ts
  → typing/sscFormulas.ts
  → typing/buildForensicReport.ts
```

---

## Repository layout

```
TypingHub.in/
├── LICENSE                 # Proprietary — not open source
├── README.md
├── backend/                # API, scoring, prerender/agent HTML, admin auth
│   ├── .env.example        # All live env keys (no secrets)
│   ├── server.js
│   ├── middleware/
│   └── utils/
└── react-frontend/         # UI, typing engine, prerender
    ├── src/
    ├── public/
    └── scripts/            # prerender, publish-build, font subset
```

The root `package.json` is not the app runner. Work inside `backend/` and `react-frontend/`.

---

## Local development

**Requirements:** Node 20, MongoDB, npm.

```bash
# API
cd backend
cp .env.example .env          # then fill local values only
npm install
npm run dev                   # http://127.0.0.1:9501

# UI (separate terminal)
cd react-frontend
npm install
npm start                     # http://localhost:3000  (proxies /api to :9501)
```

Never commit `.env`. Production secrets (SSH, Mongo, Razorpay, SMTP, Aadhaar key, Cloudflare, AdSense, GA4) are handed out of band, not via this repository.

---

## Tests

```bash
# Backend regressions (cache, entitlements, competition score, routing helpers)
cd backend && npm test

# Practice typing engine (alignment, SSC maths, Hindi, DEST/CHSL/NTPC WPM, live vs submit)
cd react-frontend
npx react-scripts test --watchAll=false --testPathPattern=src/typing/__tests__
```

A passing local suite does not prove official SSC/TCS software parity. A healthy `/api/health` does not prove production HTML or CSP.

---

## Deployment

A push to `main` runs `.github/workflows/deploy.yml` (build, routing checks, backend tests, then SSH). The VPS publishes a staged build; it must not compile directly into the live directory.

---

## Security

- Report vulnerabilities privately: **contact@typinghub.in**. Do not open a public issue with secrets, tokens, or exploit detail.
- Admin, user, and preview routes are noindex. Do not document private admin URLs.
- Aadhaar images are encrypted at rest; retention is env-controlled (`AADHAR_RETENTION_DAYS`).
- Rate limits assume `TRUST_PROXY` matches the reverse-proxy hop count.

---

## Licence

**Proprietary. All rights reserved.** See [`LICENSE`](LICENSE) (TypingHub Proprietary Software License v2.0).

| Allowed without a written contract | Forbidden |
| :--- | :--- |
| Visit https://typinghub.in as an ordinary user | Clone, fork, or run this codebase |
| Use the public site under the [Terms](https://typinghub.in/terms-of-service) | Extract the engine, passages, or courses |
| | Operate a competing typing / DEST / certificate product from this source |
| | Train AI models on this repository |
| | Remove copyright or trade-mark notices |

Third-party npm packages and SIL OFL fonts keep their own licences. Those licences do **not** apply to TypingHub original code or content.

Licensing requests: [contact@typinghub.in](mailto:contact@typinghub.in)

---

## Disclaimer

Practice results are educational. They are not an official score, appointment, or government certificate. Examination rules change with each notification; candidates must read the latest official notice.

---

<p align="center">
  © 2025–2026 TypingHub.in · All rights reserved · <a href="LICENSE">Licence</a>
</p>
