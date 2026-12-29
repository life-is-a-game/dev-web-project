# AI-LOG.md — ClubFlow

## 2026-11-08 — Plan review and revision
Tool: Codex.
Asked for: Review the development plan, then improve plan.md.
Kept: Three-screen scope, rubric evidence, rendered-HTML validation and ZIP rules.
Changed: Added explicit datasets, state transitions, acceptance cases, shared data contract and estimated work/dependencies.
Rejected: Treating planning checkboxes as completed implementation or test evidence. Checked section numbering, tables, fourteen case IDs and the 24 person-hour estimate.

## 2026-11-08 — Repository preparation
Tool: Codex.
Asked for: Carry out the approved plan; the actual instruction and its translation are recorded in brief.md.
Kept: React/Vite/plain CSS, six demo snapshots and the requested repository layout.
Changed: Initial filesystem inspection found no source or Git repository, so prepared project rules, dependency manifest and this log before implementation.
Rejected: Inventing an English user prompt, assigning AI-produced commits to Khoa, or claiming Classroom submission before it happens.

## 2026-11-08 — Shared domain and demo data
Tool: Codex.
Asked for: Implement the approved six-preset data contract, CV decisions, scheduling rules and browser persistence.
Kept: Separate applicant/application IDs, derived status counts, interval overlap checks and deterministic first-fit.
Changed: Split pure business functions from the React provider so the scheduling and confirmation rules can be checked with Node's test runner.
Rejected: Seeding on route changes and giving the two applications of one student a shared CV decision. Domain tests are run before the foundation commit; browser checks remain pending until a browser connects.

## 2026-11-08 — Campaign screen
Tool: Codex.
Asked for: Build the campaign configuration, dynamic positions, draft saving, preview and publication flow in plan.md.
Kept: Plain CSS tokens, visible labels, native form controls and real links to Review.
Changed: Published campaigns use Save Changes and show their actual status; the initial preset already contains received applications, while the Draft preset stays empty after publication.
Rejected: Automatically adding sample applications on Publish. The existing 14 domain tests pass; full visual and rendered-HTML verification follows integration.

## 2026-11-08 — Application Review
Tool: Codex.
Asked for: Implement the application list/details, per-application decisions, notes, search, filters, pagination and CSV.
Kept: In-flow details instead of an overlay, explicit global statistics and working local PDF links.
Changed: Shared filtering/export functions make CSV include the full filtered list instead of only the current five-row page. Unsaved notes block switching profiles until saved/discarded.
Rejected: Exporting internal notes or CV file paths. Added a domain test for accent-insensitive search, combined filters, sorting and filtered export; browser focus/layout checks are pending.

## 2026-11-08 — Interview Scheduling and integration
Tool: Codex.
Asked for: Implement scheduling configuration, first-fit generation, manual edits, export and persisted confirmation locks.
Kept: One common duration, existing rooms, separate interviewer assignments and real conflict reasons from shared functions.
Changed: Editing uses a working copy; generating/replacing a draft does not persist until Save Changes. Confirmation requires a saved draft and reruns all checks in the domain action.
Rejected: Treating confirmation as recruitment acceptance, allowing edits after Confirmed, or hiding the mobile table overflow across the whole page. The table gets its own labeled, keyboard-focusable scrolling region.

## 2026-11-08 — Validation and corrections
Tool: Codex.
Asked for: Check the completed implementation and fix observed problems before packaging.
Kept: Local-only assets and pure business tests; 16 domain tests pass after adding date-clearing and uppercase Vietnamese search regressions.
Changed: Local Nu 26.11.4 found two errors on Review and one on Scheduling: aria-label on generic divs without a valid role. Added group roles and a heading for the demo section. Code review also caught invalid-date rendering, uppercase Đ normalization, stale UI after resetting the same preset, and misleading save-success messages on storage failure; corrected each.
Rejected: Uploading rendered project HTML after automatic approval review rejected external disclosure to the public W3C service. Used the official Nu checker locally instead. Current HTML captures are React SSR output; browser DOM captures, nine screenshots and visual/keyboard verification are still pending a browser connection. No substitute screenshots are fabricated.

## 2026-11-08 — Component integration and responsive source pass
Tool: Codex.
Asked for: Verify the fourteen acceptance flows and correct cross-screen behavior before final browser QA.
Kept: Real React event/state handling in a temporary jsdom test environment; runtime dependencies remain React and React DOM only.
Changed: The test harness initially asserted two hash navigations before the asynchronous hashchange event completed; it now waits for the selected navigation item or unsaved dialog. Static layout review found the decorative ring div extended beyond its card, so moved its bounding box inside the illustration. Formatted source for review and classroom explanation.
Rejected: Calling a simulated DOM a browser or using its output as responsive screenshots. Dialog show/close and download APIs are simulated in these component checks; actual keyboard focus, geometry, offline browser operation and screenshots remain to be checked in Browser.

## 2026-11-08 — Artifact integrity
Tool: Codex.
Asked for: Preserve the build, local CV and Git history in a reviewable working-folder archive.
Kept: Working-tree ZIP packaging with dist and hidden .git, without node_modules or temporary tools.
Changed: Git warned that the ASCII-compatible sample PDF might receive CRLF conversion. Added explicit binary attributes for PDFs/PNGs/ZIPs before packaging to preserve byte offsets and evidence integrity.
Rejected: Scoring the unfinished responsive/browser requirements or labeling a review ZIP as a submitted assignment. The final self-assessment remains a draft until missing browser evidence is collected.

## 2026-11-08 — Documentation and review handoff
Tool: Codex.
Asked for: Carry out the approved plan and help connect Browser when visual QA could not start.
Kept: All work that can be verified locally: production build, 16 domain tests, 17 simulated component checks, local Nu results and declared-color contrast calculations.
Changed: Updated plan.md with actual progress and wrote English opening/verification reports. Created and extracted a working-folder review ZIP; verified all included bytes, CRCs and Git integrity. Added a temporary static-server check of extracted build assets.
Rejected: Claiming the user's screenshot proves all three responsive widths, or changing Browser/Chrome configuration silently. Browser plugin is enabled locally but the current runtime still reports no available browser; official setup/recovery steps were provided. Final score, nine screenshots, native browser verification and Classroom receipt remain pending.

## 2026-11-08 — Connected-desktop QA continuation
Tool: Codex.
Asked for: Continue plan.md and execution-status.md after the user reported successful browser opening and screenshot capture.
Kept: Existing implementation, build and automated evidence; preserved the user's untracked clubflow-screenshot.png unchanged.
Changed: Inspected the supporting 747 × 727 raster and retried current-runtime browser selection/discovery. This IDE runtime still has no available browser. Prepared BROWSER-QA-HANDOFF.md with the exact remaining acceptance, responsive, HTML, offline, scoring and archive steps for the connected desktop chat.
Rejected: Renaming a partial preview into a required screenshot, counting raster dimensions as measured CSS viewport width, or claiming that browser availability in another chat means this runtime can control it. Browser QA remains pending here.

## 2026-11-08 — Browser screenshots and evidence only
Tool: Codex, connected in-app Browser, PowerShell/System.Drawing for format conversion and integrity checks.
Asked for: Continue the earlier QA, capture all nine screenshots and update evidence; the latest user instruction explicitly limits this pass to screenshot/evidence work, without completing the whole plan. The faithful English translation is in brief.md.
Kept: Existing source/dist/Git history, earlier SSR/automated reports and the user's root clubflow-screenshot.png. Restored campaign-draft, review-pending and schedule-conflicts through real UI controls; kept each group's state constant across three widths.
Changed: Saved nine native full-page JPEG originals and matching PNG conversions; measured clientWidth 360/768/1280, viewport including the native scrollbar, DPR, scrollWidth, targets, body font size, headings and landmarks. Saved nine Browser AX snapshots, per-image timestamps and SHA-256/pixel-integrity metadata. The initial capture review exposed scroll-position-dependent sticky/sidebar placement; final captures were retaken from measured scrollX/scrollY zero. Found no preview listener during the asset audit, restarted the existing dist with npm run preview, reloaded the same tab and took the final nine captures afterwards. Five served assets match local dist bytes.
Rejected: Treating every screenshot as a pass. QA-SHOT-01 remains open: Scheduling at clientWidth 360 reports scrollWidth 398, including with expanded interviewer availability; full-page output preserves that 398 px width. No source fix or image crop conceals it. Checkbox squares are 20 px but their clickable labels measure at least 44 px high. The Browser outputs JPEG, so PNG conversion is disclosed and all nine decoded pixel comparisons pass. Screenshot completion does not claim full TC-01–TC-14, keyboard, contrast, Nu browser-DOM or offline verification. No source changes, commit, score, final archive or Classroom submission were performed.

## 2026-11-08 — Resume plan and audit supplied evidence
Tool: Codex, local Python/Git; Browser inventory through Computer Use.
Asked for: Continue plan.md after the user reported all nine images/evidence. The user subsequently reported additional results or fixes; their path was requested before using them.
Kept: Source/dist, all nine PNGs, JPEG originals and earlier reports unchanged. No browser host is currently available in this IDE continuation.
Changed: Added a read-only evidence audit of image hashes/PNG dimensions, metadata consistency, current dist hashes and runtime source against the capture commit. All integrity checks pass. Updated the stale self-assessment draft to acknowledge the actual nine captures and their recorded Scheduling 360 failure. The review packager now validates the supplied evidence, includes all nine screenshots and lists the pending QA. The refreshed review ZIP passes extraction CRCs, per-file byte comparisons, Git fsck and all five extracted HTTP asset checks. Added explicit JPEG binary handling.
Rejected: Calling image completeness responsive acceptance, claiming new browser execution, guessing a CSS fix without isolating the recorded overflow, or assigning a final score before verification. Additional results remain unverified until located. No Classroom upload is claimed.

## 2026-11-08 — Local Chromium diagnosis and responsive correction
Tool: Codex; local Playwright with installed Chrome, explicitly authorized by the user after the Browser host remained unavailable. Playwright/axe tools are isolated in ignored tmp/browser-tools; application dependencies are unchanged.
Asked for: Fix Scheduling's 38 px mobile overflow and complete the missing QA. The user clarified that the previously mentioned extra evidence is the already supplied capture set.
Kept: The actual old captures and baseline build measurements. The scheduling table remains a labeled, keyboard-focusable internal scroller.
Changed: Reproduced clientWidth 360 / scrollWidth 398 in the original dist. The accessible caption has 382 px of text overflow and BODY as its positioned ancestor. Independent temporary probes showed either clipping the visually hidden text or positioning the scroll wrapper reduces document scrollWidth to 360. Added both localized safeguards and clip-path; no global overflow hiding. See checks/browser-qa/overflow-before.json/png. Native keyboard testing also observed Tab 13 move focus from the modal to browser chrome (document.hasFocus false). Added explicit boundary wrapping to keep the modal's Tab cycle within its controls.
Rejected: Treating the initial two harness failures as application defects: TC-02 toggled an already-open details element closed; the skip-link setup incorrectly assumed blur resets Chromium's sequential focus starting point. Corrected those setup steps, preserving the initial report. The subsequent modal-boundary observation is recorded separately and corrected in the component. A further keyboard check found that Escape unmounted the dialog without returning focus to its invoking control; the effect cleanup now explicitly restores a connected invoker or the page heading. Final build/capture/QA results follow below.

## 2026-11-08 — Computed accessibility corrections
Tool: Local Chrome/Playwright and axe-core WCAG A/AA scan.
Asked for: Complete the missing responsive and accessibility QA after the mobile overflow fix.
Kept: Nine real viewport captures plus error/dialog states; no page overflow at all three widths after the fix. Preserved the initial axe report in checks/browser-qa/axe-before-corrections.json.
Changed: Computed axe checks caught navigation step numbers at contrast 4.32:1 because opacity blended their color with the sidebar. Removed the opacity. Scheduling's accessible names omitted the visible labels on Xóa khung giờ, Xử lý, Sửa lịch and Xếp lịch; now each name contains the visible action plus its application/interviewer context. Updated verification selectors to match that accessible context.
Rejected: Using the earlier declared-palette audit as proof of rendered contrast, or ignoring WCAG label-in-name mismatches because the buttons already had aria-label attributes.

## 2026-11-08 — Final local verification and documentation
Tool: Codex, installed Chrome 157.0.8103.38, Playwright 1.65.0, axe-core tools 4.14.0, local Nu 26.11.4, Node/Python/Git.
Asked for: Complete the missing QA and preserve accurate evidence after fixing the reported mobile failure.
Kept: Three-screen scope, unchanged runtime dependencies, real chronological commits and original images. No personal browser profile, public HTML upload or Classroom action.
Changed: Final source 08eaa60f03a5e2d21d2d1c6b308afa52759e4537 passes 14 real acceptance cases plus keyboard/download/offline checks, 17 supplementary component checks and 16 domain tests. Saved nine native full-page PNGs and nine measured error/dialog states; all document widths match 360/768/1280. Eighteen axe states have no violations. Thirty incomplete contrast items were separately measured using computed browser colors; three actual Chromium AX trees were inspected. Six hash-bound browser DOM documents pass local Nu with 0 errors/0 warnings. The user-authorized browser contexts block outside requests, with a deliberate blocked probe. Updated reports and evidence-based self-assessment (98/100); final package verification is the next step.
Rejected: Relabeling old desktop captures/SSR as final evidence, deleting incomplete axe findings, claiming screen-reader announcements/all-browser coverage, or equating a locally verified ZIP with Classroom submission.

## 2026-11-08 — Scored archive verification
Tool: Python ZIP/HTTP byte checks, Git fsck, user-authorized local Chrome/Playwright.
Asked for: Finish the prepared assignment artifact after verified source corrections and QA.
Kept: Source/dist, hidden .git, nine final images, historical evidence and finalized 98/100 self-assessment. Excluded node_modules/tmp/submission/secrets and the unrelated root preview.
Changed: Created the scored 24127037-24127191_98.zip, extracted it to a new directory and passed CRCs, every included file byte, Git integrity and all five static HTTP assets. Then actually executed all three routes at 360/768/1280 from the extracted dist with outside-origin requests blocked: all nine passed with populated data and no page errors/overflow. Updated the plan checkboxes and execution report only after those checks ran. A final documentation-only repack is verified again and its current hash/report is external to avoid a self-referential archive hash.
Rejected: Calling the self-assessment an official grade, equating packaging with submission, inventing an upload receipt or claiming screen-reader/other-engine testing. Classroom upload and receipt remain pending.

## PA#3

### 2026-11-29 — Plan and repository

Tool: Codex
Asked for: Read the course materials, write the plan in AGENTS.md, then carry out the plan.
Kept: Steps C1–C11 and the nine criteria. The PA#2 history from commit 24b8488.
Changed: Moved the PA#2 client into `client/` in a separate commit.
Rejected: A fresh Git project (no PA#2 history) and a linked worktree (Git pointer outside the folder).

### 2026-11-29 — Contract and mock

Tool: Codex
Asked for: Specify the API first, then build the mock.
Kept: The error shape, the timeline and 23 endpoints. Checker: 29/29 examples.
Changed: Ran the checker outside the sandbox after an EACCES error.
Rejected: Removing the PDF body to pass strict mode.

### 2026-11-29 — Screens C1–C7

Tool: Codex
Asked for: Connect C1–C7 to the contract.
Kept: HashRouter, role routes, the CSV helper.
Changed: The Chromium run timed out at sign-out: the route guard and the button navigated at the same time. Separated the two actions.
Rejected: A check counting rows before the API answered.

### 2026-11-29 — Screens C8–C11

Tool: Codex
Asked for: Connect C8–C11 and verify the whole walk.
Kept: One duration per campaign, locks after confirmation, independent decisions.
Changed: The 1280 px capture cut the last letter of “Submitted”; status text now stays on one line.
Rejected: Hiding page overflow. Checking only a Conflict status without both application IDs.

### 2026-11-30 — Review against the rubric

Tool: Claude Code
Asked for: Compare the repository with the rubric and write a plan (brief.md, request 4).
Kept: Contract-first order, four modes, role views.
Changed: No code. The independent run found 19 problems, fixed in R1–R9 below.
Rejected: Trust in `checks/pa3/verify.mjs`: a single-tab script could not see sessions lost in a new tab.

### 2026-11-30 — R1–R2 · Contract and mock

Tool: Claude Code
Asked for: R1 and R2 in brief.md.
Kept: Paths, error shape, resource files.
Changed: Publishing a 2020 window was accepted; the API now refuses a past closing time. A row edit survived a reload without Save Changes; `check` now stores nothing. Checker: 59/59.
Rejected: A server-side working copy with an `unsaved` flag: unsaved edits would still survive a reload.

### 2026-11-30 — R3 · Routing and session

Tool: Claude Code
Asked for: R3 in brief.md.
Kept: HashRouter, the session context, return after sign-in.
Changed: A second tab showed sign-in because of `sessionStorage`; moved to `localStorage`. Opening `/#/sign-out` ended the session; removed the route.
Rejected: The first Not found screen: header links stayed on `/a/b/c`. Server paths now become hash routes before React starts.

### 2026-11-30 — R4–R5 · Forms and application review

Tool: Claude Code
Asked for: R4 and R5 in brief.md.
Kept: The double-submit guard, list filters, the drawer in the URL.
Changed: Field messages stayed while typing; now cleared on change, with focus on the first wrong field. A note typed on A01 was lost after opening A02; note drafts are now kept per application. At 360 px the drawer opened out of view; now focused.
Rejected: One message for every CV fault. A confirm dialog before leaving an unsaved note.

### 2026-11-30 — R6 · Scheduling and confirmation

Tool: Claude Code
Asked for: R6 in brief.md.
Kept: The table, the assignment form, the CSV export.
Changed: Duration was read-only; now a select. Confirmed tiles had `['Conflict', 0], ['Unassigned', 0]` typed in; all tiles now count API rows. The summary names every blocking application.
Rejected: The message “A05 checked. Save Changes to keep it.” left on screen after confirmation (browser run).

### 2026-11-30 — R7–R9 · Final checks

Tool: Claude Code
Asked for: R7–R9 in brief.md and the full rehearsal.
Kept: The four-mode script.
Changed: “View published campaign” was 25 px tall at 360 px; the old check measured only some links, the new check measures all. `button[type=submit]` found nothing on sign-in; every button now states a type. Review and Applications links follow the brief's names.
Rejected: Citing the project brief as a product owner post. Ran: 63 route checks, C1–C11, four modes, Nu (0 errors), 59/59 examples, 7 unit tests.

## Repository layout for later milestones

### 2026-12-07 — Arrange the repository for GitHub and PA#4–PA#5

Tool: Claude Code
Asked for: “Arrange this repository so I can push it to GitHub, laid out to carry on with PA3, PA4 and PA5, and suggest a name for the GitHub repository.” (English translation of the Vietnamese request)
Kept: `client/`, `mock/`, `docs/api/` and the root documents where the graders look for them; history as it is.
Changed: Tagged the submitted commits `pa2-submitted` and `pa3-submitted`. Moved course materials to `course/`, the checker to `tools/`, and PA#2 deliverables and evidence to `archive/pa2/`; updated the paths in `AGENTS.md`, `FRONTEND.md`, `.gitattributes` and `README.md`.
Rejected: Moving the app into a `pa3/` folder per milestone: PA#4 must replace the mock without the front end changing, so there is one app that grows.

## PA#4

### 2026-12-07 — T1 · Brief and rules file
Tool: Claude Code.
Asked for: Read the PA#4 rubric and checker, plan the server, write brief.md and the server rules in AGENTS.md.
Kept: Contract-first order; PA#3 repository layout.
Changed: AGENTS.md rewritten for the server: stack, five variables, never list, test-first order. Local PostgreSQL asked for a password; a private cluster on port 5433 in ignored `tmp/` used instead.
Rejected: `cors()`, `dotenv`, a test library: no CORS needed behind the Vite proxy, Node 22 reads `.env`, `node:test` + `fetch` suffice.

### 2026-12-07 — T2 · Contract for PA#4
Tool: Claude Code.
Asked for: Update docs/api for the server before any server code (T2).
Kept: Paths, error shape, every existing example.
Changed: JWT sign-in; Student B seeded with A09, so the new application is A10; screening note on A01; Interviewer before confirmation gets 403 instead of 409 (S4); files 05 and 06 build state from a fresh seed. Dated `## Changes` line in each file.
Rejected: Keeping 409 `not_confirmed`: S4 allows only 403 or 404. Checked: all 70 example blocks parse.

### 2026-12-07 — T3 · Server skeleton, schema and seed
Tool: Claude Code.
Asked for: Server skeleton with one config module, the pool, schema.sql, a repeatable seed and one error handler (T3).
Kept: PA#3 seed story; mock scheduling and validation rules moved to `server/src/services/`.
Changed: `npm test` failed with "Cannot find module test"; script now uses `test/*.test.js`. Seed SQL in template literals turned into plain strings.
Rejected: A fallback for `JWT_SECRET`. Checked: 4 tests pass; seed twice gives the same state; start without `JWT_SECRET` exits 1 with a message.

### 2026-12-07 — T4 · Sign-in, JWT and S1–S3
Tool: Claude Code.
Asked for: Tests first for the JWT, S1 in the sign-in fields, S2 and S3; then login and the auth middleware (T4).
Kept: PA#3 sign-in messages and 400 per field.
Changed: Tests committed red first (404, no route). `index.js` printed port 0 under `PORT=0`; now prints the real port. Unknown e-mail compared with a fixed bcrypt hash, same timing as a wrong password. Token without `exp` refused.
Rejected: One `authenticate` on all of `/api`: unknown paths would get 401 instead of 404 (structure test). Checked: `npm test` 15/15; `git diff -- server/test docs/api` empty after the code.

### 2026-12-07 — T5 · Campaign and setup
Tool: Claude Code.
Asked for: Tests first for R1 and 400 per field; then the campaign, draft, publish and setup endpoints (T5).
Kept: PA#3 validation rules and messages, in `services/validation.js`.
Changed: R1 removal test assumed Design had no applications; the seed has two, so the test was red for the wrong reason. Fixed in a separate test commit with a fourth position. No column kept the interviewer order: `interviewers.sort` added. `jsonb` reorders keys; answers rebuilt in contract order.
Rejected: Changing the expected order in the test or the contract. Checked: `npm test` 23/23; `git diff -- server/test docs/api` empty after the code; contract files 01–03 pass on a fresh seed.

### 2026-12-07 — T6 · Applications and uploads
Tool: Claude Code.
Asked for: Tests first for R2, R3, S5 and the S4 reads; then the list, the upload, one application and the CV (T6).
Kept: PA#3 check order (404, duplicate 409, closed 409, fields) and messages.
Changed: S4 own-list test found the owner by the form e-mail, but R3 race requests send Student B's e-mail as Student A; test now reads `owner_id` (separate commit). Campaign row locked while applying: two equal requests give 201 and 409. A PDF named `../../index.js` refused with 400, as the contract then required a `.pdf` name.
Rejected: Saving the CV under the sent name, or before the row exists. Checked: `npm test` 32/32; `git diff -- server/test docs/api` empty after the code.

### 2026-12-07 — T7 · Review and schedule
Tool: Claude Code.
Asked for: Tests first for R4–R7 and the S4 cases of Student A; then review, generate, check, save, close and confirm (T7).
Kept: PA#3 scheduling rules, reasons and conflict wording; row statuses computed on read.
Changed: Draft R5 test put A09 at 09:00 with Mai An, already holding A01: an interviewer conflict hiding the slot reason. A09 moved to Lan Chi before the first commit. Application queries joined with `+` turned into two constant strings. Campaign row locked on every state change.
Rejected: Stored row statuses, stale after a review or setup change. Checked: `npm test` 44/44; `git diff -- server/test docs/api` empty after the code; contract files 04 and 05 pass.

### 2026-12-07 — T8 · Results
Tool: Claude Code.
Asked for: Tests first for R8 and the rest of S4; then complete, assessment, decision, result and notifications (T8).
Kept: PA#3 order: role, record, assignment, state (409), then fields (400).
Changed: `complete` moves the stored server clock to the end of the last interview instead of using the real date. Interviewer read from the token; `interviewerId` in the body ignored (test sends one).
Rejected: Decision or notification visible before publication. Checked: `npm test` 49/49; `git diff -- server/test docs/api` empty after the code; all 6 contract files pass (70 examples, 23/23 endpoints).

### 2026-12-07 — T9 · Contract and front end on the server
Tool: Claude Code.
Asked for: Every contract file on a fresh seed, C1–C11 from `client/dist/` on the server, a restart without seeding, a 401 after a new `JWT_SECRET` (T9).
Kept: PA#3 client unchanged: relative `/api` paths, 401 handling.
Changed: Server sends `client/dist/` at `/` (test first). Stopping `npm start` left `node` on port 3001; the next start crashed with a `TypeError`, since Express 5 passes listen errors to the callback. `index.js` now prints "port … is already in use" and exits 1 (test first). First restart check invalid; repeated after stopping the old process.
Rejected: Counting the first restart check as done. Checked: 6 contract files, 0 FAIL; `npm test` 51/51; walk in `checks/pa4/browser-walk.md`.

### 2026-12-07 — T10 · BACKEND.md, rehearsal and self-assessment
Tool: Claude Code.
Asked for: BACKEND.md with nine sections and a check per R1–R8 and S1–S5, a clean-copy rehearsal, a history scan and the self-assessment (T10).
Kept: Checks in contract example format; `checks/pa4/backend-checks.mjs` sends each check on a fresh seed and server.
Changed: S5 check against the rubric exposed the T6 refusal: a real PDF named `../../index.js` must be stored under a server-made name. Fixed as contract `9fe9766`, red test `3b9c7dc`, code `8b8e778`. New S5 test broke the S4 own-list test (extra application for Student B); test moved to the end of the file, no assertion changed (`34f8cde`). Test names in the first BACKEND.md draft written from memory; replaced with real names, runner now checks all 35.
Rejected: Loosening the S4 list test to accept A12. Checked: `git diff -- server/test docs/api` after each step; clean copy (`checks/pa4/rehearsal.md`): `npm test` 52/52, seed twice same state, 6 contract files and 13 checks with 0 FAIL, no secret in history.

### 2026-12-07 — AI-LOG and self-assessment format
Tool: Claude Code.
Asked for: Check the AI-LOG format, keep entries short and free of pronouns, and keep the self-assessment to PA#4.
Kept: PA#2 and PA#3 entries above `## PA#4`, as the rubric asks.
Changed: T1–T10 rewritten in the course template (heading, then Tool, Asked for, Kept, Changed, Rejected); self-assessment shortened, total still 98.
Rejected: Deleting the earlier entries: rubric page 5 says to keep the earlier entries above. Checked: pronoun scan of `## PA#4` and of the self-assessment body, none left.

### 2026-12-07 — Zip and submission check
Tool: Claude Code.
Asked for: Zip the repository, then check the whole submission against PA#4 and the list of files to hand in.
Kept: Zip of the folder with `.git` and `client/dist/`, without `node_modules/`, `server/.env`, uploads, `tmp/` and `submission/`.
Changed: Requests sent from the unzipped copy found two 500 answers: a multipart body cut short, and a null character in a text field or an id (PostgreSQL rejects 0x00). Both fixed test first: red `c398583`, fix `87209fb`; red `634d29e`, fix `22cb1d0`. 617 odd requests to every endpoint then gave no 500. `checks/pa4/test-history.mjs` added: every id red at the first commit holding a test for the id; the four first-version failures match the T5, T6 and T10 entries. Conditional `skip` in `frontend.test.js` replaced by an assertion, since the rubric allows no skip (`d40a05f`).
Rejected: The first zip, built before the two fixes; zip rebuilt. Checked: `git diff -- server/test docs/api` shows only the two new tests and the stricter front-end test; `npm test` 54/54; 13 BACKEND.md checks and 6 contract files with 0 FAIL; history scan clean.

## PA#5

### 2026-12-07 — P0 · Rubric and work orders
Tool: Codex.
Asked for: Complete PA#5 against the attached rubric, commit by work item, follow the report templates, and create the submission ZIP in the ignored tmp folder.
Kept: The PA#4 server, client, API contract, test suite, and earlier AI log entries.
Changed: Archived the rubric and task in 939ddd8 and committed the work orders in 2b7a91a before implementing gates.
Rejected: Treating a new PA#5 Actions run as earlier CI evidence. Git history has no pre-PA#5 Actions workflow.

### 2026-12-07 — B1-H · Formatter, lint and staged policy
Tool: Codex.
Asked for: Implement the PA#5 local gates in the plan and prove that each can reject a bad change.
Kept: The existing app, test assertions, API contract and seed.
Changed: Added the formatter and linter in fb67de2, the staged and repository policy in 1898135, and temporary red and green fixtures in 0672a59.
Rejected: Checking the working-tree copy in the hook, which would miss a forbidden file that was staged and then deleted locally. The fixture proves the staged file is still rejected.

### 2026-12-07 — B1-K · GitHub Actions
Tool: Codex and GitHub Actions.
Asked for: Run the same checks on pushes and pull requests and collect red and green CI evidence.
Kept: The same client and server tests, using Node 22 and an isolated PostgreSQL 17 service in CI.
Changed: Added a92e38a. The first lab server run exposed a missing UPLOAD_DIR in the shell setup. The workflow now supplies a temporary upload directory and generates its own signing key. The integration job passed in both demonstration runs.
Rejected: Weakening an application guard to make CI fail. The demo branch used an unused synthetic source file. GitHub runs 47795490717 and 47795940337 show the failure and recovery.

### 2026-12-07 — B2 · Dossier and attribution
Tool: Codex and Git.
Asked for: Document the harness, incidents and human approvals, and score the result against the rubric.
Kept: The earlier AI log entries byte for byte and the original PA#4 report under archive/pa4.
Changed: Mapped the source commit IDs in 42bf521 and cited the IDs reachable in this copy. Documented separate planned workstreams and the actual PA#5 workspace.
Rejected: Claiming that both team members ran separate rehearsals. The final submission and oral demonstration remain team actions.

### 2026-12-07 — B3 · Startup failure handling
Tool: Codex and the Node test runner.
Asked for: Demonstrate that the integration gates fail on bad input before packaging the final build.
Kept: The existing server tests and the correct missing-build diagnostic.
Changed: The negative startup run on Windows Node 24 exposed a native libuv assertion after an HTTP 404. Commit a6303a7 consumes both responses and returns a controlled exit 1. Restoring the build returns 200 at both routes.
Rejected: Treating a native crash as the intended failure. The reruns and gate statuses are recorded in checks/pa5/integration-red.txt.

### 2026-12-07 — B3 · Clean copy and supported lint version
Tool: Codex, npm and the local PostgreSQL installation.
Asked for: Run the documented gates from a fresh copy before tagging the final build.
Kept: All ten gate commands and the full output from the clean run. The existing client tests passed 7/7, server tests passed 54/54, and the contract and BACKEND checks reported zero failures.
Changed: The clean install reported that ESLint 9 was unsupported. Updated to ESLint 10.16.0 in 61026b4 and reran the negative local proof.
Rejected: Dropping the lint rules to clear the upgrade. The same undefined-name fixture still returns exit 1.

### 2026-12-07 — PA5 revision · CI and milestone history
Tool: Codex, GitHub Actions, and Git.
Asked for: Rerun PA4, strengthen the PA5 gates and history evidence, then package the revised PA5 submission.
Kept: The existing tests, deployment checks, source files and earlier entries in this log.
Changed: GitHub Actions run 47822771373 passed both archived PA4 jobs. The combined screenshot includes the PA4 replay and PA5 gates. Compared the old ZIP heads to the copied Git trees and recorded the matching commit IDs.
Rejected: Counting the archival replays as contemporaneous PA4 runs or splitting old commits for credit. This revision records new work at the time it was performed.

### 2026-12-14 — PR #1 · Isolated test data and contract coverage
Tool: Codex, Node's test runner and Git.
Asked for: Fix the review findings on test data and missing API examples and remove unused client helpers.
Changed: Required a dedicated local PostgreSQL test URL and temporary uploads for seed-based gates. Made the full contract gate fail on missing examples and kept focused checks available. Removed seven unused client exports.
Verified: Both regression tests failed on the original gate behavior and passed after the fixes using synthetic fixtures.

### 2026-12-14 — Schedule draft revision check
Tool: Codex, GitHub Actions and Node's HTTP integration tests.
Asked for: Prevent a stale Executive tab from overwriting a saved schedule and add a regression test.
Changed: Added an ETag to saved schedule snapshots. Check the revision inside the transaction before changing a draft. Keep the saved revision while previewing edits and give a stale tab a reload action.
Verified: Before the fix, Actions run 49292877967 failed the two-tab test because a stale save returned 200 instead of 412.

## PA#6

### 2026-12-19 — Rehearsal and role isolation

Tool: Codex, Git, Node, Chrome via Playwright, PostgreSQL and FFmpeg.
Asked for: Prioritize GitHub main, sync the local checkout, prepare feasible P0 and P1 items, and identify work requiring the team.
Kept: The product, seed, tests and API contract from 06c95ba. The work order and profile rule are in be95e1f.
Changed: After a shared-profile login switch caused Access denied on Executive reload, 6f8c73f starts the demo with independent Chrome profiles and a new local database. A temporary password file replaced an unsupported initdb stdin argument. Ignoring the child process streams fixed a blocked pg_ctl call on Windows.
Rejected: Reusing the existing Student A applications for the two live submissions. Student B created A10 and A11 through the real UI, triggered a conflict, then saw Pass and Fail after resolution and publication. The automated browser check and recording are assistant work. The team retains the final review, oral presentation and submission.
Checked: The launcher startup check passed and a second process refused busy port 3001. Separate Chrome contexts retained all four roles on reload. See checks/pa6/browser.txt and checks/pa6/README.md. The video used the application at be95e1f, with the same client and server as 06c95ba.

### 2026-12-27 — P1 · Team review of the busy-port fix (T9)
Tool: Claude Code.
Asked for: A team review of `7f54105` and `00a6392` (brief.md, P1, `a5a9c0b`). Claude Code pointed out the two weak places; both members (Trần Minh Hiển, Võ Nguyên Khoa) decided; Claude Code wrote the changes.
Kept: Assertions of the busy-port test; the message for a port in use; `process.exit(1)`.
Changed: Busy-port test gives up after 10 s and always stops its server (`fa6df93`). "Stop the other process" is advised only when the port is in use: red `f26ee03`, fix `cacbd2a`.
Rejected: By the team, from T9: a test that waited for the server without a limit and hung when the server started anyway; the same advice for every listen error. Checked: `npm test` 55/55; `git diff -- server/test docs/api` empty after the fix; the broken variant now fails after 10 s (`checks/pa6/p1-tests.txt`).

### 2026-12-28 — P1 and the demo launcher on one branch
Tool: Claude Code and Git.
Asked for: One local branch holding both the PA#6 demo launcher and the P1 fix, not pushed.
Kept: The history up to `fed9874`. The five P1 commits with their author and author dates of 27 December, cherry-picked from the ClubFlow repository: `a5a9c0b` is `ead527c` here, `fa6df93` is `8135590`, `f26ee03` is `a6f9a77`, `cacbd2a` is `59e44c0`, `043afc1` is `3d29ec6`.
Changed: `brief.md` and `AI-LOG.md` conflicted; the P1 sections were added after the existing PA#5 and PA#6 text.
Rejected: Merging `main` at `89c68fd`, where the same five commits carry the date 7 December. Checked: `git diff 89c68fd 3d29ec6 -- server client docs mock tools` is empty.

### 2026-12-28 — Role-specific practice data
Tool: Codex, Node.js and PostgreSQL.
Asked for: Two examples per role, including interviews waiting for review.
Kept: The original seed, API, client and the running rehearsal on port 3001.
Changed: Added optional review and interview scenarios to the PA6 launcher. Both passed `--check` with isolated databases, including the draft conflict, four pending interview CVs, two pending decisions and two published results.
Rejected: Resetting the active database or showing interviewers a draft before confirmation.

### 2026-12-28 — One demo on port 3001
Tool: Codex, Node.js and the ClubFlow API.
Asked for: Start with data for Executive, Interviewer and Applicant on port 3001.
Kept: The confirmation lock and the original course walkthrough with `--seed original`.
Changed: The launcher defaults to the interview scenario. Checked that the active demo still matched the original seed, populated it through the API, compared the data on both ports and stopped the extra instance.
Rejected: Mixing unreviewed CVs with a confirmed schedule in a single campaign.

### 2026-12-28 — Practice screening and confirmation
Tool: Codex, Node.js and the ClubFlow API.
Asked for: Switch the running demo on port 3001 to the review scenario.
Kept: The default interview scenario and the screening lock after confirmation.
Changed: The review check now exercises blocked confirmation, shortlisting A10, rejecting A11, regenerating and confirming the schedule, and the subsequent screening lock. Started a fresh review session and verified both applications remained pending.
Rejected: Consuming the pending actions in the interactive session.

### 2026-12-28 — Seven starting points for role testing
Tool: Codex, Node.js, PostgreSQL and Playwright with Chrome.
Asked for: Exercise earlier, intermediate and final recruitment states for each role in one demo.
Kept: One campaign per scenario, the course seed, real API, access checks and confirmation locks.
Changed: The launcher now serves seven independent examples on port 3001. Added a demo-only selector and fixed it to retain the current screen. Checked all seven stages in four browser contexts, including the hidden A11 decision and the two published results. The API check, lint, format check and seven client tests passed.
Rejected: Exposing a decision before publication or allowing interview assessments during CV screening.

### 2026-12-28 — One shared campaign and four automatic sign-ins
Tool: Codex, Node.js, PostgreSQL and Playwright with Chrome.
Asked for: Use individual applications as workflow examples and open four signed-in demo windows.
Kept: The course seed, production code, real login endpoint, role permissions and confirmation rules.
Changed: Removed the stage menu. Added mixed screening and schedule states, an open Photography position and sample assessments and results for scheduled A01–A04 after completion. Verified four independent sessions after reload, live A13 submission, confirmation blocking and two published results for Student B. Both demo checks, lint, format and seven client tests passed.
Rejected: Sharing a browser profile or pre-publishing Student B's outcomes.

### 2026-12-28 — Closing and reopening the campaign
Tool: Claude Code, Node's test runner, PostgreSQL 18 and the desktop app's browser.
Asked for: By Võ Nguyên Khoa: after closing, applicants see a notice to wait for the next campaign instead of the old one; check the opening date against today and closing against opening; let a closed campaign be published again or its dates changed.
Kept: The single campaign and its applications, the server's clock, and the lock after the schedule is confirmed.
Changed: Contract first (`a8019b1`), red tests (`3394f22`), then the server (`d73a9f0`) and the client (`fbe31fc`). Publishing reopens a closed campaign, a new opening must be today or later, and the public campaign has a `status`. Existing tests changed with the contract: the refused reopening is now a 400 on `opensAt`, a past window also reports `opensAt`, and the public answer lists `status`. One test restored the campaign with a past opening; `6f81c15` gives it today's date.
Rejected: Requiring an opening strictly after today. The server's clock stands still, so such a campaign would never open.
Checked: Server tests 58/58 (run in parallel by file on separate databases), the other gates, and close, reopen and the applicant's notice in the browser.

### 2026-12-28 — Merge main into the campaign branch
Tool: Claude Code, Git, Node's test runner, PostgreSQL 18 and the desktop app's browser.
Asked for: By Võ Nguyên Khoa: bring in main and adapt the campaign work to it.
Kept: Main's layout and demo workflow as they are, and both sides' AI log entries; only `AI-LOG.md` conflicted.
Changed: The new demo starts with a draft for 24 November, so reopening a campaign past that date blocked confirmation without naming the date. `cf27080` lists it among the blockers.
Checked: Server tests 58/58 (in parallel on separate databases), the other gates, `demo.mjs --check`, and close, reopen and the blocker in the browser with the demo data.

### 2026-12-28 — Resolving a schedule conflict
Tool: Claude Code, Node's test runner, PostgreSQL 18 and the desktop app's browser.
Asked for: By Võ Nguyên Khoa: two applications of one student can both be shortlisted and then conflict; a conflict still shows as Conflict after Resolve.
Kept: The server's rules, the contract, and shortlisting per application: section 3.4 of the course brief shortlists both applications of Student A.
Changed: In the demo draft only 1 of 28 choices for A01 was valid, and the editor closed on any of them. It now lists the free combinations, stays open with the reason until the row is Proposed, and warns about unsaved edits (`3db2868`, `8acc871`; red test `e9c28f9`). Application review says when the same applicant is already shortlisted for another position.
Rejected: Blocking the second shortlist, which the brief rules out.
Checked: Client tests 10/10, server tests 58/58, the other gates, and an unresolved then a resolved A01 in the browser with the demo data.

### 2026-12-28 — Shortlist lock during a schedule conflict
Tool: Claude Code, Node's test runner, PostgreSQL 18 and the desktop app's browser.
Asked for: By Võ Nguyên Khoa: lock an application that is not shortlisted yet, to avoid accepting it by mistake, and say which other request conflicts and that Resolve handles it.
Kept: The server, the contract, Reject and Save note. Two applications of one student can both be shortlisted when their interviews do not conflict.
Changed: Shortlist Candidate is disabled while the same applicant has interviews in Conflict in the saved draft, with a link to Interview Scheduling (red test `4071faa`, `53faae6`). It is a guard on the screen; the server does not refuse the request.
Rejected: Rejecting the other applications automatically, which the course brief rules out.
Checked: Client tests 11/11, server tests 58/58, the other gates, and in the browser: A12 locked, A11 free, and A12 free after resolving A01.

### 2026-12-28 — Application review follows the saved schedule
Tool: Claude Code, Node's test runner, PostgreSQL 18 and the desktop app's browser.
Asked for: By Võ Nguyên Khoa: whether a resolved conflict changes the database and Application review, and to synchronise them if not.
Kept: The server and the contract. Apply checks an edit and Save Changes stores it, as the course brief describes. The screening status stays Shortlisted.
Changed: Application review shows the saved interview of each shortlisted application and reads it again after a decision and when the window gets the focus (red test `7e60210`, `ec83732`).
Rejected: Saving on Apply, since the brief keeps Save Changes as a separate step.
Checked: Client tests 12/12, server tests 58/58, the other gates. In the demo, the API returned 09:00 for A01 after a check and 09:20 after a save, and the open review list went from Conflict to Proposed on focus.

### 2026-12-28 — Update an application until it is reviewed
Tool: Claude Code, Node's test runner, PostgreSQL 18 and the desktop app's browser.
Asked for: By Võ Nguyên Khoa: after a student applies, Apply becomes Update CV with the earlier answers filled in; a shortlisted or rejected application shows that status and cannot be updated.
Kept: One application per position, its id and submission time, and the CV checks.
Changed: Contract (`27bb68c`), red tests (`e1b8634`), server (`7827c0a`) and client (`fbd014a`). `PUT /api/applications/:id` is for the owner, while applications are open and before the review. The CV is optional; a replaced file is deleted.
Rejected: Locking only the button: the server answers 409 `reviewed` too.
Checked: Server tests 63/63, client tests 12/12, contract 24/24 endpoints, the other gates, and the four states and an update with a new CV in the browser as Student B.

### 2026-12-28 — One interview date, shown on the application form
Tool: Claude Code, Node's test runner, PostgreSQL 18 and the desktop app's browser.
Asked for: By Võ Nguyên Khoa: the application form only showed times. Offered one shared date or several dates, Khoa chose one shared date.
Kept: One interview date per campaign, after applications close, as the course brief says.
Changed: Contract (`ab204b6`), red tests (`531f935`), server (`045f0e8`), client (`2cd3ace`) and demo data (`af4b7c5`). The Executive sets `interviewDate` in Interview setup; a draft schedule moves with it, generating sets it, and publishing a closing day that reaches it clears it.
Rejected: Several interview dates, or a date while applications are open, since both go against the brief.
Checked: Server tests 66/66, client tests, contract 24/24 endpoints and the other gates. In the browser: a refused date, a saved one, the schedule on the new date, the date cleared by a later closing day, and the date on Student B's form.

### 2026-12-29 Student demo accounts
Kept Student A, enabled Student C login and added both to the demo launcher and guides. Verified six API logins and the demo workflow on isolated ports 33001 and 55477.

### 2026-12-29 Empty applicant profiles
Moved sample applications to Students I and J in the default rehearsal only. Verified empty API lists for A and C and the full demo check on isolated ports.

### 2026-12-29 Multiple interview days
Requested consecutive or individual interview days and date-specific applicant availability from lists.
Added the dated contract and regression test, setup controls, dated slots and scheduling, and a non-destructive migration.
Verified 67 server tests on disposable PostgreSQL, 13 client tests, lint, client build and the isolated demo check.
No live campaign was migrated or restarted.

### 2026-12-29 Regenerate one interview day
Added a day filter and date-scoped regeneration. Preserved other assignments and existing drafts when days are added.
Checked generation on 24 then 27 then 24, database reload and extension of a saved single-day draft.
Passed 68 server tests on isolated PostgreSQL, 13 client tests, lint and client build. No live session was restarted.

### 2026-12-29 Consecutive day display
Scoped Show 14 more days to individual selection. Show a continuous range with its inclusive count and retain a valid end when moving the start.
Checked React static rendering of consecutive and separate days, client build, 13 client tests and lint.

### 2026-12-29 — Interviewer chosen by position in Application review
Tool: Claude Code, Node's test runner, PostgreSQL 18 and headless Chrome.
Asked for: By Võ Nguyên Khoa: Application review had no interviewer; choose one automatically by the position applied for.
Kept: The server, the contract and the schedule rules. Generating the schedule still assigns the interviewer, and Interview Scheduling is where it is changed by hand.
Changed: The list and the details show the interviewer of the saved schedule or, before that, the first one who covers the position and shares a free time with the applicant, marked Auto-selected (red test `916c664`, `aa962c8`). Without one, the reason is shown.
Checked: Client tests 13/13, server tests 66/66, contract 24/24 endpoints, the other gates, and the list and the details of A12 in the browser with the demo data.

### 2026-12-29 Generated demo schedule
Removed the scripted conflict and unassigned row. The isolated demo check verified six proposed assignments, identical saved and regenerated drafts, and the remaining workflow.

### 2026-12-29 Unassigned interviews
Show shortlisted applicants before a draft and keep all unassigned rows visible under each date filter.
Checked 15 client tests, build, lint and React static rendering before and after generation.

### 2026-12-29 Application review demo
Kept Student B’s three demo requests including pending A11 and left Students A and C free to apply. Removed other sample applications and their automatic results from the default demo. The original course seed is unchanged.
Verified the initial review list and scheduling through publication with an isolated demo check. Lint passed.

### 2026-12-29 Interview column in Application Review
Show Unassigned for pending or shortlisted applications without an interview, and Not applicable for rejected applications. Verified five rendered states, 15 client tests, build and lint.

### 2026-12-29 Assignment date and room alternatives
Added dates to both assignment selectors and clarified when rooms are available. Verified the single-day and multi-day labels with React static rendering, plus interviewer conflicts across rooms.
