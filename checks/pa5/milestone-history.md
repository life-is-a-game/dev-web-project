# Milestone Git history verification

The archived Git checkouts establish which work belongs to each milestone. The table pairs each ZIP's Git HEAD with the corresponding commit reachable from the revised PA5 branch. Every listed tree ID matched on both sides. The SHA-256 values identify the archives inspected on 7 December 2026.

| Milestone | ZIP Git HEAD | Commit in this repo | Source commit date | Matching Git tree | Source ZIP SHA-256 |
| --- | --- | --- | --- | --- | --- |
| PA2 baseline | `24b8488` | `24b8488` | 2026-11-08 | `ed15563952504de6f36806753e32c4b36aeb820d` | `a91f2ed4fcbe8e711bd57bb953ccb959969d3946d14a7814262ac813bf9accdd` |
| PA3 | `d17b9e3` | `a29b7b6` | 2026-11-30 | `874c7e46e914c94c5127676ccfad9e1f9aafbd60` | `7ae88c923df5bd60eac9fb6886804bb18bfbef5c65d5a82c809cc34463983c7c` |
| PA4 | `b1470f5` | `40cbf15` | 2026-12-07 | `ef0e3baedd7857e5311f6282c457ff43e628daff` | `fa48e8acb0e4aa9799a02005719f095c6817ad412cbb64dde2a2f27e5ef506dd` |

The PA3 history begins from the PA2 baseline `24b8488`. The separate PA2 repair ZIP ends at `59381b7` and adds three AI log entries from 9 November. This dossier uses the PA2 baseline carried into PA3. The PA2 version actually received by Classroom determines which entries must be compared for grading.

The first PA5 package is `a38c782`. It is the parent baseline of this revision. The project copy changed author and committer metadata on 12 PA3 commits before PA5. Use the original archives to check that metadata and use the mapping to locate equivalent commits. [Original-to-copy commit map](historical-commits.tsv)

## Examples of separate changes

| Work | Commits and files |
| --- | --- |
| PA4 occupied-port regression | `15f4a89` added `server/test/startup.test.js`. `dd4a1e9` fixed `server/src/index.js` in a separate commit. The test file is identical at both commits. |
| PA5 rules and gates | `f5693a8` changes `AGENTS.md`. `fb67de2` adds format and lint, `1898135` adds the policy and hook, and `a92e38a` adds CI and its startup check. |
| PA5 log and evidence | `793e140` starts the PA5 log, `0672a59` records negative controls, `044f067` captures CI runs and `a38c782` records the first clean package's gate output. |

The PA3 rules update `bb35bca` also changed the brief and AI log. Historical mixed commits remain visible in the archive and are assessed as they were made. The revised package adds new evidence commits with their actual dates.

```sh
git log --follow -- AGENTS.md
git log --follow -- AI-LOG.md
git log -- .github/workflows .githooks checks/pa5
git show --stat 15f4a89 dd4a1e9
git diff --exit-code 15f4a89 dd4a1e9 -- server/test/startup.test.js
```
