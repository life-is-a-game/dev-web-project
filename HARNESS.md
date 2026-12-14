# ClubFlow harness and AI dossier

## 1. Team

| Student | Work in the repository | PA#5 workstream in the team plan |
| --- | --- | --- |
| 24127037 · Trần Minh Hiển | PA#2 prototype and browser verification, recorded from `c91af10` to `24b8488`. | Local gates, rules history, earlier incidents, self-assessment and ZIP rehearsal. |
| 24127191 · Võ Nguyên Khoa | PA#3 round-two client and mock changes from `bb35bca` to `a29b7b6`, and PA#4 Express/PostgreSQL implementation, tests and evidence from `ca68f37` to `40cbf15`. | CI, PA#4 incidents, final gate run and packaging. |

The PA#5 implementation and dossier were prepared with Codex in Hiển's workspace, as recorded in [AI-LOG.md](AI-LOG.md#pa5). The table records the team's planned ownership for this milestone.

## 2. The gates

The workflow is [`.github/workflows/ci.yml`](.github/workflows/ci.yml), introduced in `a92e38a`. It runs on pushes and pull requests with Node 22. The integration job uses an isolated PostgreSQL 17 service. The local pre-commit hook checks staged content after it is enabled.

| Gate and coverage | Tool and command from the repository root | Where it runs | Introduced | Evidence of a failure |
| --- | --- | --- | --- | --- |
| Format PA#5 harness files, workflows and application manifests | Prettier · `npm run format:check` | Local command and CI | `fb67de2`, aggregate runner added to scope in `cdaca20` | [Actions formatter job](https://github.com/life-is-a-game/dev-web-project/actions/runs/47795490717/job/146548086302), fixture in `7596bdc`. [Local proof](checks/pa5/gate-fail-demo.txt). |
| Reject undeclared names, duplicate keys, unreachable code, and constant conditions in the active app and harness | ESLint · `npm run lint` | Local command and CI | `fb67de2` | [Actions linter job](https://github.com/life-is-a-game/dev-web-project/actions/runs/47795490717/job/146548086718) and [local proof](checks/pa5/gate-fail-demo.txt) for the undefined name. |
| Reject banned files, literal credential patterns, cross-origin server configuration and interpolated SQL | Git + Node · `node checks/pa5/policy.mjs --tree HEAD` | Local command and CI. The enabled hook uses `--index` and also checks for commits mixing server tests and implementation. | `1898135` | [Local proof](checks/pa5/gate-fail-demo.txt) rejects the staged contents even after the working-tree file is removed. |
| Find banned paths and likely credentials in reachable Git history | Git + Node · `node checks/pa5/policy.mjs --history` | Local command and full-history CI checkout | `1898135` | [Local proof](checks/pa5/gate-fail-demo.txt) shows the historical check stays red after removing the offending fixture from the tip. |
| Build the production client | Vite · `npm --prefix client run build` | Local command and CI, before the server tests | `35f9cad`, moved to `client/` in `ac0a2c9` | [Integration proof](checks/pa5/integration-red.txt). |
| Check PA#3 mock validation and scheduling | Node test runner · `npm --prefix client test` | Local command and CI | `0829208` | [Integration proof](checks/pa5/integration-red.txt). |
| Check server contract and business rules through HTTP | Node test runner · `npm --prefix server test` | Local command and CI | `c9260e3` establishes the server and test entry point. | `15f4a89` added the red occupied-port case. [Integration proof](checks/pa5/integration-red.txt) also exercises the final command. |
| Seed twice and verify the built UI and the seeded API start together within 30 seconds | Node + HTTP · `node checks/pa5/startup.mjs` | Local command and CI | `a92e38a`, Windows failure handling in `a6303a7` | [Integration proof](checks/pa5/integration-red.txt). |
| Check each API contract file against a fresh seed and require an example for every endpoint | Course contract checker · `node checks/pa4/contract-each.mjs` | Local command and CI | `4ece4cc` | [Integration proof](checks/pa5/integration-red.txt) and [gate regression tests](checks/pa5/gates.test.mjs). |
| Exercise the examples in BACKEND.md from freshly seeded states | Course contract checker + Node · `node checks/pa4/backend-checks.mjs` | Local command and CI | `2fbb4c3` | [Integration proof](checks/pa5/integration-red.txt). |

Run `node --test checks/pa5/gates.test.mjs` to verify the test environment guard and contract coverage checks using synthetic fixtures.

The hook can be reproduced with `node checks/pa5/prove-local-gates.mjs` after installing the root dependencies. Its files and commits are created in disposable fixtures.

GitHub Actions rejected the demonstration commit `7596bdc` in the formatter and linter jobs. The integration and policy jobs passed. Revert `1f379d3` removed the synthetic file, and the next run passed. [Red run](https://github.com/life-is-a-game/dev-web-project/actions/runs/47795490717) · [Green run](https://github.com/life-is-a-game/dev-web-project/actions/runs/47795940337) · [Actions screenshot](checks/ci-runs.png)

The Actions capture now includes the PA#5 gates and the PA#4 archival replay. The PA#4 T9 test failed on the original pre-fix source `7f54105` and passed on `00a6392` with an identical test blob. A third run on 7 December 2026 verified the full archived PA#4 submission on Node 22 and PostgreSQL 17. These hosted PA#4 replays ran after the first PA#5 package and before this revision. Their dates and archived source IDs are recorded in the evidence. [PA#4 red](https://github.com/life-is-a-game/dev-web-project/actions/runs/47818036956) · [PA#4 green](https://github.com/life-is-a-game/dev-web-project/actions/runs/47818328176) · [PA#4 verification rerun](https://github.com/life-is-a-game/dev-web-project/actions/runs/47822771373) · [Replay provenance](checks/pa5/pa4-ci-replay.md)

The final build uses ESLint 10.16.0 (commit 61026b4). The local proof was rerun on that version with the same rules.

## 3. How to run them

Use an up-to-date Node 22 release (22.13 or later) and a disposable PostgreSQL 17 database. The revised submission ZIP uses the `final` tag. To replay that archived run, check out the GitHub tag `pa5-final-v2` and follow the instructions at that tag.

```sh
git clone https://github.com/life-is-a-game/dev-web-project.git
cd dev-web-project
npm ci --ignore-scripts
npm ci --prefix client --ignore-scripts
npm ci --prefix server --ignore-scripts
```

Start a local PostgreSQL test database and wait for `docker exec clubflow-pa5-db pg_isready -U postgres -d clubflow_test` to report that it is ready. On an existing PostgreSQL 17 installation, create a dedicated database named `clubflow_test` or `clubflow_test_<name>`.

```sh
docker run --rm -d --name clubflow-pa5-db -e POSTGRES_DB=clubflow_test -e POSTGRES_HOST_AUTH_METHOD=trust -p 127.0.0.1:55475:5432 postgres:17
export CLUBFLOW_TEST_DATABASE_URL=postgres://postgres@127.0.0.1:55475/clubflow_test
```

In PowerShell, set `$env:CLUBFLOW_TEST_DATABASE_URL = 'postgres://postgres@127.0.0.1:55475/clubflow_test'`. Each gate that seeds the database creates and removes its own temporary upload directory and generates a signing key. The test account needs permission to reset the schema in the dedicated test database.

```sh
npm run format:check
npm run lint
node checks/pa5/policy.mjs --tree HEAD
node checks/pa5/policy.mjs --history
node --test checks/pa5/gates.test.mjs
npm --prefix client run build
npm --prefix client test
npm --prefix server test
node checks/pa5/startup.mjs
CLUBFLOW_CHECK_REPORT_DIR=tmp/pa5-reports node checks/pa4/contract-each.mjs
CLUBFLOW_CHECK_REPORT_DIR=tmp/pa5-reports node checks/pa4/backend-checks.mjs
```

On PowerShell, set `$env:CLUBFLOW_CHECK_REPORT_DIR = 'tmp/pa5-reports'` once and run the two Node commands without the environment prefix. The contract and BACKEND checkers also use local ports 3101 and 3102. `node checks/gates.mjs` runs all commands above and sets the ignored reports directory by default. Enable the automatic hook in a writable checkout with `git config core.hooksPath .githooks`.

For the PA#6 demo, copy [`server/.env.example`](server/.env.example) to `server/.env`, configure a separate demo database and generate a fresh `JWT_SECRET`. Run `npm --prefix server run seed`, then `npm --prefix server start` and open `http://localhost:3001`. [GitHub Actions](https://github.com/life-is-a-game/dev-web-project/actions)

## 4. Rules file timeline

These are the commits from `git log --follow -- AGENTS.md`. The AI log entries already in the PA5 baseline remain verbatim. Some of their commit IDs refer to the original repository. The copy changed author and committer metadata on 12 PA#3 commits, which changed 69 IDs while keeping the committed trees, messages and dates. The milestone history verification identifies the original archive trees, matching commits and examples of separately committed work. [Milestone Git history](checks/pa5/milestone-history.md) · [Original-to-copy commit map](checks/pa5/historical-commits.tsv)

| Date | Commit | Rule change | Reason and evidence |
| --- | --- | --- | --- |
| 2026-11-08 | `c91af10` | Established React/Vite/CSS, three viewport widths, keyboard focus, 4.5:1 text contrast, 44 px targets, fixture data and evidence from runs. | PA#2 team brief for the three prototype screens. The contrast and overflow incidents below show the checks used. |
| 2026-11-08 | `de3d138` | Put temporary formatting and verification tools in ignored `tmp/` outside the runtime manifest. | The same commit's AI log entry “Prototype correction pass” records use of jsdom and the Nu checker and distinguishes browser checks still pending at that point. |
| 2026-11-29 | `f5eaa40` | Added relative API calls, a committed contract before consumers, a repeatable mock, multiwidth and offline checks, and preservation of prior AI log entries. | PA#3 moved from prototype state to an API-driven client. The PA#3 brief and AI log were updated in the same commit. |
| 2026-11-30 | `bb35bca` | Added an explicit stack and a product-specific never list. Rule 8 forbade sign-out or state changes on opening a URL. Rules 11 and 12 kept the layout overflow and note privacy requirements. | The PA#3 round-two review found URL-triggered sign-out. See the incident below and the R3 AI log entry. |
| 2026-12-07 | `0ade839` | Organized course materials, milestone checks and archived deliverables into stable paths. | The AI log entry “Arrange the repository for GitHub” records the layout change. Its old submission-tag statement is retained. The working copy used for PA#5 has no earlier submission tags. |
| 2026-12-07 | `ca68f37` | Added Express, PostgreSQL, HS256 JWTs, parameterized queries, same-origin requests, PDF limits, test-first order and the prohibition on changing checks to make them pass. | PA#4 T1 in the AI log records the stack decision. T9 and the ZIP retest below show the rules applied. The no-skip rule is reflected in the client-build assertion in `019a829`. |
| 2026-12-07 | `f5693a8` | Added exact PA#5 gate commands, isolated-data and approval rules, and retained contract-first and test-first work. | The PA#5 work order `2b7a91a` follows the rubric's fresh-copy and gate-evidence requirements. The hook and CI now check rules that had previously depended on review. |

## 5. Self-review

| Milestone and assistant output | What caught it | Fix commit | Rule or follow-up |
| --- | --- | --- | --- |
| **PA#2.** A visually hidden scheduling caption made a 360 px document 398 px wide. | Native Chromium geometry and isolated style probes. [Before measurements](archive/pa2/checks/browser-qa/overflow-before.json) | `b65bd73` clips the caption and positions the table scroller. The final check in `9dbfbb8` reports 360/360 for that viewport. | The 360/768/1280 and no-global-overflow rules in `c91af10` already covered the problem. The overflow rule was retained at PA#3. |
| **PA#2.** Navigation counts used opacity and rendered at 4.32:1 contrast against the sidebar. | The automated axe check used computed colors. [Initial axe report](archive/pa2/checks/browser-qa/axe-before-corrections.json) | `08eaa60` removes the opacity and aligns several scheduling controls' accessible names with their visible names. | The 4.5:1 rule in `c91af10` stayed in force. Browser evidence now includes computed contrast checks. |
| **PA#3.** Opening the hash route for sign-out by URL ended the current session. | The round-two route and new-tab review exposed the behavior. [R3 AI log](AI-LOG.md#pa3) · [Browser evidence](checks/pa3/browser.json) | `4126a4c` makes sign-out a button action and removes the direct sign-out route. | `bb35bca` added the rule against URL-triggered writes or sign-out. |
| **PA#4.** When the API port was occupied, the startup callback read a missing address and raised a `TypeError`. | `15f4a89` occupied a real port in a Node integration test. [T9 evidence](checks/pa4/rehearsal.md) | `dd4a1e9` reports the listen error and exits with one line. | The test-first rule in `ca68f37` was applied. The PA#5 startup gate also uses a kernel-assigned port. |
| **PA#4.** A cut-short multipart request and a text field with a null character each produced HTTP 500 in the first package. | The extracted ZIP rehearsal reproduced the failures. New tests in `67ed43a` and `61b7530` demonstrated the incorrect responses. [PA#4 AI log](AI-LOG.md#pa4) | `39ce925` returns `400 bad_body` for an unreadable form. `59ebd7c` reports a field-level error for invalid text and 404 for a malformed ID. | The shared error-shape and test-first rules in `ca68f37` covered both. The later `019a829` also turned a skipped frontend check into an assertion. |
| **PA#5.** The startup gate identified a missing build, but its initial unhandled exception also triggered a native libuv assertion on Windows Node 24. | Removed the build in a disposable clone and ran the startup gate. [Integration proof](checks/pa5/integration-red.txt) | `a6303a7` consumes both responses and reports failure with exit 1. The same check exits 0 after restoring the build. | The existing red/green requirement covered this failure. The negative check now also records the command's observable exit status. |

## 6. Human gates

| Step requiring a team decision or a role holder | Who can run it and where it is recorded |
| --- | --- |
| Approve changes to recruitment behavior | The team approved starting the PA#3 round-two corrections in request 5 of `bb35bca:brief.md`. The contract and implementation then changed in separate commits. |
| Reset or migrate a shared database | A team maintainer chooses and approves the target. The PA#5 runs by Codex used an isolated database. [Seed implementation](server/src/db/seed.js) · [Rules](AGENTS.md#never) |
| Confirm a schedule or publish a decision | The Executive role makes these decisions. Automated and browser runs used synthetic Executive accounts. R7 verifies the schedule lock and R8 verifies publication is final. [PA#4 checks](BACKEND.md) · [Browser walk](checks/pa4/browser-walk.md) |
| Handle a real applicant CV | The assigned club roles handle real CVs. The team rules exclude real CVs and student data from prompts, fixtures and Git. The demo consumes generated fixtures. [Rules](AGENTS.md#never) |
| Publish to GitHub and submit to Classroom | Hiển requested GitHub publication. The Actions runs record the authorized publication of the demonstration branch. A team member retains the final review and Classroom hand-in from their student account. PA#2 recorded the same submission boundary in `24b8488`. [PA#2 handoff](archive/pa2/checks/execution-status.md) · [PA#5 AI log](AI-LOG.md#pa5) |

The team kept the choice of whether to submit an archive and what to demonstrate at the oral. The assistant built and checked the package. This boundary is recorded in the PA#5 AI log and the PA#2 handoff.

## 7. What we would change

On the next project, start CI in the first milestone. The first workflow should build a fresh checkout and run the same small, executable acceptance test as the local command. Deliberately try a harmless failing case before relying on the workflow. That gives later milestones a dated record of which regressions the gate could catch when they happened.
