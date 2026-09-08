# Project orientation

The user requested a reusable project study on 2026-09-08 to avoid repeating broad exploration for small changes.

- Use the compact orientation below first; consult the relevant section of `docs/PROJECT_STUDY.md` for architecture, feature dependencies, the production CSS incident, and verification limits.
- Use `docs/PROJECT_ROUTE_MAP.md` and targeted entries from `docs/PROJECT_FILE_INDEX.json` when locating a route or dependency. These are dated snapshots, not substitutes for current source.
- Read `.agents/AGENTS.md` for the existing workspace instructions, including blog category priorities when relevant.
- Before editing, check current changes and the relevant source files. Reuse the study to narrow reads; do not promise to edit safely without reading changed code.
- Keep study notes current after meaningful changes. `docs/refresh-project-index.ps1` regenerates the static inventory without running the application.
- `docs/` is gitignored. These notes exist in this local workspace and will not automatically follow a clone or deployment. Do not infer architecture from placeholder examples in older docs.

## Compact orientation (2026-09-08, commit bdc1743)

- Frontend is React 18 + TypeScript + CRA (`react-scripts`), not Vite/Next/Tailwind. Run scripts inside `react-frontend/`; backend is Express/Mongoose under `backend/`, normally port 9501. Root package is not the app runner.
- Frontend routes/providers: `react-frontend/src/App.tsx`. Entry and hydration: `src/index.tsx`. Main UI: `src/pages/Home.tsx` + `Home.css`; navigation/footer: `src/components/Header/` and `Footer/`.
- Shared CSS: `src/index.css` imports `styles/design-tokens.css` and `styles/components.css`; `.th-scope` pages additionally use `styles/th-system.css` before their page CSS. Several pages mirror tokens and retain legacy overrides.
- Shared typing path: exam/course page config -> `src/components/common/TypingEngine.tsx` -> `src/hooks/useTypingTest.ts` -> `src/typing/{alignText,buildForensicReport,sscFormulas}.ts`. Backend competition scoring is separate in `backend/utils/typingScore.js`.
- Course pages use `src/components/common/CoursePageLayout.tsx`, `contexts/CourseContext.tsx` and `components/Checkout/CourseCheckoutModal.tsx`. Course order pricing uses `/api/courses/create-order`; the generic payment order endpoint is for competition.
- Production build runs `react-frontend/scripts/prerender.js`. Keep Font Awesome core CSS imported early, its `autoAddCss=false`, and the external main stylesheet alongside inlined homepage CSS. The historical nonce-only CSP blocked un-nonced inline assets after prerender removed the external link.
- Live homepage styling was observed working. TypeGear direct navigation still recorded recoverable hydration errors: backend `middleware/agentHandler.js` serves the Home snapshot for other routes, and its route names differ from `App.tsx`. Do not assume a successful dev page or `/api/health` proves production rendering.
- Deployment: `.github/workflows/deploy.yml` -> root `deploy.sh` -> VPS Nginx/PM2, with Cloudflare at the edge. A push to `main` deploys. Starting `backend/server.js` connects to the configured DB and may seed an empty course collection.
- Verified baseline: 98 backend assertions passed; local API integration skipped (backend offline). Frontend tests/build were not verified; frontend test escalation was rejected by automatic approval review reporting an account usage limit.
