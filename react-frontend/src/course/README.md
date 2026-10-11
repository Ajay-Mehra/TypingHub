# Complete Typing Course v2

Owner-approved rebuild (11 Oct 2026) of the paid Complete Typing Course
(courseId `complete-typing-course`, URL `/courses/complete-typing-course`).
Research: `docs/reports/Global typing courses research.md` (local, gitignored).

## Product

One course, three tracks, same purchase:

| Track | Levels | Notes |
|---|---|---|
| `english` | 30 (URLs `/courses/complete-typing-course/level/:id` unchanged) | Level 30 stays the server-scored certificate attempt (30 WPM / 95%) |
| `hindi-remington` | 20 (`/courses/complete-typing-course/hindi-remington/level/:id`) | Remington GAIL typewriter order; Kruti Dev selectable (layout `krutidev`) — same keys except danda/nukta/a few symbols |
| `hindi-inscript` | 16 (`/courses/complete-typing-course/hindi-inscript/level/:id`) | Inscript phonetic (Mangal); output always Unicode |

Weak-key practice: `/courses/complete-typing-course/practice/:track`.

### English units (research §4a)
1 Home row (L1 F J space, L2 D K, L3 S L, L4 A ;, L5 G H) · 2 Top row (L6 R U, L7 E I, L8 T Y, L9 W O, L10 Q P) · 3 Bottom row (L11 V M, L12 B N, L13 C , X ., L14 Z + alphabet) · 4 Shift (L15 left Shift + right-hand capitals, L16 right Shift + left-hand capitals) · 5 Punctuation (L17 ; : ' ", L18 - / ? ! ( ) &) · 6 Numbers & symbols (L19 number row, L20 % $ @ # * and exam formats) · 7 Fluency (L21 common patterns, L22 frequent + government words, L23 dynamic weak-key practice + paragraphs) · 8 Exam skills (engine: L24 Backspace-off, L25 KDPH/DEST, L26 SSC full/half mistakes + RRB/CPCT rules, L27 10-min endurance, L28 15-min endurance, L29 full mock for the chosen exam) · L30 final (unchanged server attempt).

### Lessons
A lesson level is 3–6 short screens (`newkey` → `drill` → `words` → `sentence` → `check`). Each screen shows a small result card; the level result is the **check** screen. Hints fade: units 1–2 full keyboard + finger cue, units 3–5 hints on error, then off; every check screen from unit 3 has hints off.

Level page layout (owner's choice, 11 Oct 2026): the level page keeps the owner's earlier layout — top `level-nav` + `level-info-card`, then a 70/30 `level-body`: left the single-line text strip (`components/course/StripText.tsx`), the owner's `components/typing/KeyboardFingerChart.tsx` (next key, Shift to hold, `hindiLayout` Devanagari caps) and Start/Pause/Restart; right four live boxes (WPM, first-try accuracy, errors, time) and `HandsGuide.tsx` (hands picture with the active finger, weak-finger tracker). The screen result opens as the `result-modal-overlay`; tips, posture thumbnails and the weak-key link sit in the guide card below. This is `LessonRunner variant="classic"`; weak-key practice still uses the default `panel` runner. The typing area must fit a 1366×768 laptop without scrolling (keys 34px, 31px under 680px height).

### Pass and stars (src/course/stars.ts)
First-try accuracy (a wrong key fixed with Backspace still counts) and net WPM on the check screen. ★ = pass floor (≥90% from L1; see level JSON), ★★ = goal accuracy (97%), ★★★ = goal accuracy + goal speed. Engine levels with an exam rule also need the rule to qualify. Levels already completed before v2 stay completed.

### Data kept per learner (src/course/progressStore.ts, synced by utils/courseProgressSync.ts)
`tracks[track] = { completedLevels, stars, best, keyStats }`, `practiceDays`, `practiceMsByDay`, `dailyGoalMinutes`, `targetExam`, `settingsAt`. English `completedLevels` stays the legacy field too. Server: `backend/utils/courseProgress.js` merges (union of levels/days, max stars/best/per-day ms, key stats: the side with more hits per key; goal/exam: the side with the newer `settingsAt`, which `setDailyGoal`/`setTargetExam` stamp). Bounds: levels 30/20/16 (`TRACK_LEVEL_COUNTS`), stars 0–3, ≤80 keys per track (key ids from fingers.ts), 400 days, 120 days of ms (≤6 h/day), goal 10/15/20/30. `targetExam` is stored as an exam slug (`ssc-chsl`; the server lowercases and dashes anything else). Read it in React with `useCourseProgress()` (`src/course/useCourseProgress.ts`; re-renders on `PROGRESS_CHANGED_EVENT`, which a sync that changed localStorage also fires; pass `{ sync: true }` only on a page that does not call `syncCourseProgress()` itself).

### AI coach (backend, paid users only)
`POST /api/courses/complete-typing-course/coach` — body is numbers/enums only (track, levelId, netWpm, firstTryAccuracy, weakKeys[], errorKinds{}); returns `{ text, source: 'ai' | 'template' }`. `POST .../drill-text` — `{ track, keys[], allowed }` → a short paragraph validated in code (only allowed characters, focus-key density), else `{ text: null }` and the client uses the deterministic drill. OpenRouter free models via a shared helper, cached, rate-limited per user, template fallback; never sends typed text or personal data.
Client: `src/course/coachClient.ts` — `fetchCoachTip(input)` → `{ text, source } | null` and `fetchDrillText({ track, keys, allowed })` → `string | null` (signed-in buyers only; null on anything else). The coach body is cleaned to what the server accepts (weakKeys: ≤5 US key ids or 'space'; errorKinds: extra, missing, wrong, case, punctuation, space, transposition). For Hindi drills `keys` and `allowed` are Devanagari characters. Quotas: 40 coach / 20 drill model calls per account per day (cache hits are free); past the quota the coach returns the template with `limited: true`, the drill `{ text: null }`.
Certificate: a faster server-scored Level 30 pass (≥95%) re-issues an already-claimed certificate in place — same id and verification code, new numbers and issue date — right after the pass (the finish response has `certificateUpdated: true`) and on a later claim (`course-generate` answers `upgraded: true`). Verification lists the earlier numbers in `previousResults`, so older printouts still verify (`backend/utils/courseCertificate.js`).

### Honest claims only
No speed promises beyond what the levels train, no "expert instructors" (say "AI coach (beta)" with template fallback), no user counts. "TypingHub certificate", not official.

## Work split (one owner per file)
- **Foundation (done, main):** `types.ts`, `fingers.ts`, `keyStats.ts`, `stars.ts`, `streak.ts`, `progressStore.ts`, `levels/index.ts` exports (placeholder data).
- **Lesson runner + level pages:** `src/components/course/*` (LessonRunner, ScreenResultCard, KeyHeatmap, FingerCue, BlockText), `src/course/dynamicDrill.ts`, `src/pages/courses/CompleteTypingCourseLevel.tsx` (+css) rewrite for all tracks, `src/pages/courses/CoursePractice.tsx` (weak-key practice), App.tsx routes, `backend/middleware/agentHandler.js` level/practice route regex, `components/typing/KeyboardFingerChart.*` fixes.
- **Content:** `src/course/levels/**` JSON + `index.ts` real exports + units, `src/course/wordlists/*`, `src/course/hindiStrokes.ts` (Devanagari text → US key strokes per layout, reverse of `typing/hindiKeymaps.ts`), content validation tests.
- **Backend + sync + coach:** `backend/models/CourseProgress.js`, `backend/utils/courseProgress.js`, coach/drill endpoints + `backend/utils/openRouter.js` (shared with `controllers/aiController.js` without changing Create Test behaviour), certificate re-issue on a better verified score, `src/utils/courseProgressSync.ts` v2 fields, `src/course/coachClient.ts`, `contexts/CourseContext.tsx` real progress %.
- **Overview redesign + copy:** `src/pages/courses/CompleteTypingCourse.tsx` (+css), honest copy in `TypingCourseLanding.tsx` roadmap, `components/common/CoursePlanSections.tsx`, `components/Certificate/*` naming, `UserDashboard` naming, `scripts/prerender.js` + `agentHandler.js` course copy (coordinate: copy strings only), course title in `backend/server.js` seed.
