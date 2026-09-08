# Project orientation

The user requested a reusable project study on 2026-09-08 to avoid repeating broad exploration for small changes.

- Use the compact orientation below first; consult the relevant section of `docs/PROJECT_STUDY.md` for architecture, feature dependencies, the production CSS incident, and verification limits.
- Use `docs/PROJECT_ROUTE_MAP.md` and targeted entries from `docs/PROJECT_FILE_INDEX.json` when locating a route or dependency. These are dated snapshots, not substitutes for current source.
- Read `.agents/AGENTS.md` for the existing workspace instructions, including blog category priorities when relevant.
- Before editing, check current changes and the relevant source files. Reuse the study to narrow reads; do not promise to edit safely without reading changed code.
- Keep study notes current after meaningful changes. `docs/refresh-project-index.ps1` regenerates the static inventory without running the application.
- `docs/` is gitignored. These notes exist in this local workspace and will not automatically follow a clone or deployment. Do not infer architecture from placeholder examples in older docs.

## Compact orientation (updated 2026-09-09, source commit cc8fce1)

- Frontend is React 18 + TypeScript + CRA (`react-scripts`), not Vite/Next/Tailwind. Run scripts inside `react-frontend/`; backend is Express/Mongoose under `backend/`, normally port 9501. Root package is not the app runner.
- Frontend routes/providers: `react-frontend/src/App.tsx`. Entry and hydration: `src/index.tsx`. Main UI: `src/pages/Home.tsx` + `Home.css`; navigation/footer: `src/components/Header/` and `Footer/`.
- Shared CSS: `src/index.css` imports `styles/design-tokens.css` and `styles/components.css`; `.th-scope` pages additionally use `styles/th-system.css` before their page CSS. Several pages mirror tokens and retain legacy overrides.
- Shared typing path: exam/course page config -> `src/components/common/TypingEngine.tsx` -> `src/hooks/useTypingTest.ts` -> `src/typing/{alignText,buildForensicReport,sscFormulas}.ts`. Backend competition scoring is separate in `backend/utils/typingScore.js`.
- Course pages use `src/components/common/CoursePageLayout.tsx`, `contexts/CourseContext.tsx` and `components/Checkout/CourseCheckoutModal.tsx`. Course order pricing uses `/api/courses/create-order`; the generic payment order endpoint is for competition.
- Production build runs `react-frontend/scripts/prerender.js`. Keep Font Awesome core CSS imported early, its `autoAddCss=false`, and the external main stylesheet alongside inlined homepage CSS. The historical nonce-only CSP blocked un-nonced inline assets after prerender removed the external link.
- Production routing fixes are now live: `middleware/frontendRedirects.js` settles legacy/slash aliases; static assets do not redirect directories or expose HTML; `middleware/agentHandler.js` serves Home prerender only at `/`, route metadata or an empty `spa-shell.html` elsewhere, and validates public blog/product/course routes. Preserve self-canonicals, real 404s, transient lookup 503s, and private-page noindex. Do not assume a successful dev page or `/api/health` proves production rendering.
- UI fonts are self-hosted under `public/fonts/ui/` with OFL licenses; the Latin Montserrat subset is preloaded. Analytics initializes its queue immediately and downloads after load/idle. Preserve the AdSense publisher/meta and external stylesheet fallback. Homepage refinements preserve hero/text/sections/card structure and add a keyboard-accessible pauseable ticker.
- Deployment: `.github/workflows/deploy.yml` -> root `deploy.sh` -> VPS Nginx/PM2, with Cloudflare at the edge. A push to `main` deploys. Starting `backend/server.js` connects to the configured DB and may seed an empty course collection.
- Latest checks: production build/prerender passed (mobile hydration, 12 desktop sections, CLS 0); routing and real HTTP regression checks passed; backend suites passed 63 + 41 assertions, real API integration skipped. Deploy workflow now gates SSH deployment on build and regression checks.
- Read `docs/GSC_ADSENSE_FOLLOWUP_2026-09-09.md` before another SEO review. Live audit: 84 valid public URLs return 200 with one self-canonical, 0 unwanted redirects, 0 wrong Home snapshots; 2 intentional missing URLs return 404. Live mobile Lighthouse: performance 63, LCP 2.9 s, CLS 0, TBT 1,580 ms, with slow-host CPU warning. CWV is not claimed resolved; GSC uses field data. AdSense screenshot shows TypingHub Getting ready / ads.txt Authorised, not a rejection. The low-value warning is for another domain.
