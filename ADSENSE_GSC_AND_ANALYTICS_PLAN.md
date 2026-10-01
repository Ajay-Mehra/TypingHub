# AdSense, GSC and Analytics plan — TypingHub.in

Saved: 24 Sep 2026.  
**Open the three dashboards on Monday 6 Oct 2026** (10–12 day wait from 24 Sep). Do not start AdSense Request review, GSC rework, or GA analysis before that date unless Jatin asks.

Jatin clicks AdSense **Request review**. The agent does not.

Older local notes (gitignored): `docs/GSC_ADSENSE_FOLLOWUP_2026-09-09.md`, `docs/MOBILE_LCP_WORK_2026-09-09.md`.

---

## Next date

| | |
| --- | --- |
| Saved | Thu 24 Sep 2026 |
| Wait | 10–12 days (Jatin’s call) |
| **Open AdSense + GSC + GA4** | **Mon 6 Oct 2026** |
| Why not sooner | Phase 1–5 crawler HTML + no-fake-testimonials went live ~12–13 Sep. Extra 10–12 days from 24 Sep lets Google recrawl Home / one exam / one blog before another review. |

Until 6 Oct: no thin-page dumps, no fake user counts, no sitemap lastmod stamp on unchanged URLs, no site remove/resubmit in AdSense.

---

## 1. Google AdSense — issue, how approval works, what to do

### What was wrong (12 Sep 2026)

- Site: `typinghub.in`
- Status: **Needs attention**
- Reason: **Low value content**
- `ads.txt`: **Authorised** (`google.com, pub-9840881106215536, DIRECT, f08c47fec0942fa0`) — this part is already fine
- `sarkariadda24x7.com` is a **different** site (also Low value there, ads.txt Not found). Do not mix the two.

This is a **site-quality** decision. Completing GA tasks, ads.txt, or CSP does not clear it. Google does not auto-approve after code changes; a new review has to be requested.

### Why it looked thin

Crawlers (AdSense + Googlebot) were getting empty `#root` on most routes. Home had prerender; About/Contact/exams/blogs looked like a shell until JS ran. Exam pages also shared one template. Fake testimonials / unverifiable counts (50k, 95%, 24/7) were a policy risk.

### What we already shipped (Phase 1–5)

1. Trust pages: About, Contact, Privacy, Terms, FAQ — real HTML in the build
2. Main hubs: CGL/CHSL/NTPC, typing test, exam-wise, course, blog index
3. Published blog bodies — prerender + `agentHandler` at request time
4. Unique per-exam copy (`examUniqueCopy.js`)
5. Named fake quotes removed; Home is “What You Practise Here”; no fake numbers back

Do not bring fake quotes or unverifiable user counts back.

### How approval is taken (6 Oct)

1. **View Source** (Ctrl+U), not the painted page:
   - `/` — “What You Practise Here”; no Rahul/Priya/Amit
   - `/about-us` — real paragraphs (`Empowering India`, exam-pattern mocks)
   - one exam, e.g. `/mp-cpct-test` — unique copy (`7 years`), not empty `#root`
   - one blog, e.g. `/blog/rhythm-and-consistency-typing-drills-for-flawless-accuracy` — article body without JS
2. AdSense → Sites → `typinghub.in` → **Request review** (Jatin only).
3. Status can stay Needs attention until they finish. Review can take **2–4 more weeks**. No guarantee.
4. Ads show only when status is **Ready**. Script on the page is not enough before that.

### Do not

- Request review from this chat / agent
- Remove and re-add the site to hurry it
- Chase GA “Set up data collection → Take action” as the AdSense fix
- Dump more thin exam-guide posts or restamp lastmod just to look active

---

## 2. Google Search Console — what was open, what to do on 6 Oct

Last export Jatin supplied: **12 Sep 2026**. Treat as field data (28-day CrUX), not a live Lighthouse score.

### Core Web Vitals (then)

| | Mobile | Desktop |
| --- | --- | --- |
| Poor | 0 | 0 |
| Need improvement | 17 | 0 |
| Good | 0 | 17 |

Open field issues (mobile):

- **INP > 200 ms** — validation had **started**; wait for that 28-day window
- **LCP still 2.5–4 s** — the **poor LCP-over-4s group is cleared (0 URLs)**
- CLS was not the remaining problem (lab CLS 0)

Lab (not field): live mobile Lighthouse ~performance 63, LCP ~2.9 s, TBT ~1,580 ms, slow-host CPU warning. Do not claim CWV resolved from lab.

Code already in for LCP: self-hosted fonts; homepage footer `content-visibility:auto` at ≤900px. Do not hide the footer.

### Indexing / HTTP (already fixed on the live site)

- 84 valid public URLs: 200 + one self-canonical
- 0 unwanted redirects, 0 wrong Home snapshots
- 2 intentional missing URLs: 404
- Slash aliases such as `/home/` still appear in impression rows — **keep 301 to canonical**, do not 200 them
- `/sitemap.xml` ~65 unique URLs; `/api/blogs/sitemap.xml` = blog index + published articles
- Admin stays noindex
- Homepage lastmod was the 12 Sep font change; **do not stamp unchanged pages with today’s date**

GSC may still show old “excluded” / “crawled not indexed” rows from before the prerender work. Inspect live URL, don’t “fix” legitimate exclusions (private, redirects, deleted).

### On 6 Oct in GSC

1. **Experience → Core Web Vitals** — INP validation finished or not? LCP still 2.5–4s or moved to Good?
2. **Indexing → Pages** — any new 404 / noindex on public URLs?
3. **URL Inspection** on `/`, `/about-us`, one exam, one blog — “Google-selected canonical” = self; screenshot of rendered HTML has real text. Request indexing only if last crawl is old and source looks right.
4. **Performance** — still brand-led (home was ~62 of ~71 clicks in 24h on 12 Sep) or exam/blog queries started?
5. Both sitemaps still submitted and 200.

If CWV is still “Need improvement” on 6 Oct, that is expected (28-day lag). Do not start a rewrite from one lab run. Only then decide if INP/LCP needs another code pass.

---

## 3. Google Analytics — reports to read on 6 Oct (future work)

Property: **GA4 `G-815F7YF0FN`**. After the 12 Sep CSP deploy, `page_view` hits reach `analytics.google.com/g/collect`.

Setup that must stay:

- `gtag('config', …, { send_page_view: false })` + router emits `page_view`
- Enhanced measurement: **Page changes based on browser history events = OFF**
- CSP `connect-src` includes `analytics.google.com` / `*.analytics.google.com`

“Set up data collection → Take action” is **not** the AdSense blocker.

### What to look at on 6 Oct (no code unless the numbers say so)

1. **Realtime** — page_view on `/` and one inner URL (sanity).
2. **Reports → Engagement → Pages and screens** — which URLs actually get sessions: Home vs `/typing-test` vs exam pages vs `/blog` vs `/typing-course` vs `/live-typing-test`. Thin URLs with traffic are the next content priority; zero-traffic thin URLs are not.
3. **Acquisition → Traffic acquisition** — Organic vs Direct vs Telegram/referral. Organic still brand-only (`typinghub`) or exam keywords (CGL DEST, CHSL typing) appearing?
4. **Engagement → Landing page** vs GSC queries — mismatch = indexing/snippet issue, not a new homepage.
5. **Events** — one `page_view` per navigation, not doubles (history toggle still off).
6. **Engagement time / bounce on exam vs blog** — if blogs get impressions in GSC but die in GA, the article HTML/title is the work, not more prerender.

Do not invent user counts from GA for the site copy.

---

## 4. 6 Oct checklist

- [ ] Waited until **6 Oct 2026**
- [ ] View Source: Home, About, one exam, one blog have real text
- [ ] AdSense status noted (screenshot)
- [ ] If source is still real text and status is still Needs attention / Low value → Jatin clicks **Request review**
- [ ] GSC CWV: INP + LCP groups
- [ ] GSC Pages + URL Inspection on those four URLs
- [ ] GSC Performance: brand vs exam queries
- [ ] GA4: pages, landings, organic, page_view not doubled
- [ ] Write a short “what Google sees now” note; only then pick the next code task

---

## Hard no’s (still)

- Agent does not click AdSense Request review
- No fake testimonials / unverifiable 50k / 95% / 24/7 staff
- No converting slash aliases to 200
- No un-noindex admin
- Do not extra-seed TypeGear SKUs
- Do not expand old indexed exam-guide posts just for volume
