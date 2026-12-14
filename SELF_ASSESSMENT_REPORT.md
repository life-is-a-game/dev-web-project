# Self-assessment — PA#5

Submitted by: 24127037 — Trần Minh Hiển

Submitted by: 24127191 — Võ Nguyên Khoa

Total claimed: 95 / 100

| Criterion | Max | Claimed | Evidence |
| --- | ---: | ---: | --- |
| 1. Rules file and how it changed | 15 | 15 | [AGENTS.md](AGENTS.md) lists the current stack, commands and constraints. [HARNESS §4](HARNESS.md#4-rules-file-timeline) traces seven changes, including the PA#3 sign-out rule and the PA#4 test-first and no-skip rules. |
| 2. Gates that run and can fail | 25 | 23 | [HARNESS §2–3](HARNESS.md#2-the-gates) documents the gates and their negative controls. [Final gate output](checks/gates-final.txt) records the clean run at the submission revision. [Actions screenshot](checks/ci-runs.png) shows the PA5 formatter and linter red-to-green pair and hosted checks of archived PA4 source. [The PA4 report](checks/pa5/pa4-ci-replay.md) distinguishes the new CI run dates from the original source dates. |
| 3. Self-review | 25 | 25 | [HARNESS §5](HARNESS.md#5-self-review) traces six incidents across PA#2–PA#5, including automated axe and HTTP tests. Each row names the observation, fix and rule. |
| 4. AI log for the whole project | 20 | 19 | [AI-LOG.md](AI-LOG.md) retains the PA2 baseline carried into PA3 and the PA3 and PA4 entries. PA5 has dated entries for what was retained, changed and rejected. [Archive comparison](checks/pa5/milestone-history.md) records the separate PA2 repair ZIP. The score uses the 8 November PA2 baseline. |
| 5. Human gates | 10 | 9 | [HARNESS §6](HARNESS.md#6-human-gates) names the role or approving team member and the evidence for each consequential action. The tracked-tree and history gates passed. Runtime variables are documented in [the environment template](server/.env.example). |
| 6. Commit history | 5 | 4 | [Milestone Git history](checks/pa5/milestone-history.md) ties three original ZIP heads to commits reachable in this ZIP and verifies their tree IDs. It gives examples of separate rule, gate, test, fix and log commits. Some earlier commits combine work items. [HARNESS §4](HARNESS.md#4-rules-file-timeline) records the earlier metadata changes in the copy. |

## What we did not manage

Actions was added in PA5. The archived PA4 replays ran after the first PA5 package and before the revision, so the historical CI criterion is subject to the grader's interpretation. PA5 was implemented and verified with Codex in Hiển's workspace. Hosted CI uses Node 22 and PostgreSQL 17. The extracted-folder rehearsal used Node 24 and PostgreSQL 18.

## What we would do differently

Enable CI with the first prototype and require one failed demonstration while the setup is new. Keep evidence and individual review records with each work order so both are available when writing the final dossier.
