# PA4 GitHub Actions replay

These checks ran on **7 December 2026, after the PA5 package was created**, using source from the archived PA4 Git history. GitHub records the original run times below. The screenshot shows the retrospective workflow on its own branch. [GitHub Actions list](https://github.com/life-is-a-game/dev-web-project/actions?query=branch%3Acodex%2Fpa4-ci-replay)

| Run started | Workflow commit | PA4 archive commit | Checkout SHA on GitHub | Result |
| --- | --- | --- | --- | --- |
| 2026-12-07 19:14:39 UTC+07 | `00d3ced` | `7f54105` | `15f4a89` | T9 failed. [Run 47818036956](https://github.com/life-is-a-game/dev-web-project/actions/runs/47818036956) and [failed job](https://github.com/life-is-a-game/dev-web-project/actions/runs/47818036956/job/146625110269). |
| 2026-12-07 19:16:17 UTC+07 | `e3d2ea9` | `00a6392` | `dd4a1e9` | T9 passed. [Run 47818328176](https://github.com/life-is-a-game/dev-web-project/actions/runs/47818328176) and [passing job](https://github.com/life-is-a-game/dev-web-project/actions/runs/47818328176/job/146626082562). |

The T9 job ran `node --test --test-reporter=tap test/startup.test.js` in `server/` on Node 22. The test binds a temporary local port, starts the API on that port, and expects a one-line error without a stack trace. The archived pre-fix source calls `server.address().port` even when listening fails. Commit `00a6392` handles the listen error before looking up the address. In the first workflow, source verification and dependency installation succeeded and the test step returned exit code 1. In the second workflow the same test step succeeded. The archived test blob is `8f20d8908c1a757c2197726cf5e022578ec4e8a3` in both commits.

Each workflow also checked the complete PA4 submission tree, archived at `b1470f5` and available on GitHub at `40cbf15`. On Node 22 and PostgreSQL 17, the client build, client tests, server tests, contract checks and BACKEND checks all passed in both runs. [Submission job from the first run](https://github.com/life-is-a-game/dev-web-project/actions/runs/47818036956/job/146625109964) · [Submission job from the second run](https://github.com/life-is-a-game/dev-web-project/actions/runs/47818328176/job/146626083251)

## Source verification

The SHA-256 of `24127037-24127191_98-PA4.zip` is `fa48e8acb0e4aa9799a02005719f095c6817ad412cbb64dde2a2f27e5ef506dd`. The Git tree IDs below were read from its embedded repository and matched against the checkout in CI.

| Archived Git SHA | GitHub checkout SHA | Matching tree ID |
| --- | --- | --- |
| `7f541051d130e73bbc92b5d5dbc31fd17ed895c5` | `15f4a8932f84405259ad80593d48bbc636f2dc19` | `95d88e1d9edf4a9d4ed854201ca1ffcaf1324baa` |
| `00a6392c07a8fd21a0f0a75c3d877aa3db8a3c77` | `dd4a1e99f2a00e141697309f73019eec1ddcb6d1` | `e779c4fdbfba10249d8e380a44cf3bedbb3600e2` |
| `b1470f5e63558fb2adeb5a8e78157fec27fde8e2` | `40cbf15521e4e025d28baa37fe5d22db681dca54` | `ef0e3baedd7857e5311f6282c457ff43e628daff` |

The supplemental ZIP carries the original PA4 files and embedded Git history alongside this report and the screenshot. The workflow and tracked evidence are on the separate [CI replay branch](https://github.com/life-is-a-game/dev-web-project/tree/codex/pa4-ci-replay).

![The two GitHub Actions runs for the PA4 archival replay](pa4-ci-replay-runs.png)

## PA4 rerun for the revised PA5 package

The PA4 source was verified again in CI on 2026-12-07 at 19:42:07 UTC+07, before preparing the revised PA5 ZIP. Workflow commit `d81b5ca` adds job summaries with the verified source IDs and uses the same PA4 checkout and test commands. Both jobs passed on Node 22. The complete archived submission job used PostgreSQL 17 and passed the client build, client and server tests, contract checks and BACKEND checks. [Rerun 47822771373](https://github.com/life-is-a-game/dev-web-project/actions/runs/47822771373) · [T9 job](https://github.com/life-is-a-game/dev-web-project/actions/runs/47822771373/job/146641250968) · [Submission job](https://github.com/life-is-a-game/dev-web-project/actions/runs/47822771373/job/146641251268)

The combined Actions capture shows both the PA4 archival replay and the PA5 gates. [Actions screenshot](../ci-runs.png)
