# Self-assessment — PA#5

Submitted by: 24127037 — Trần Minh Hiển  
Submitted by: 24127191 — Võ Nguyên Khoa

Total claimed: 92 / 100

| Criterion | Max | Claimed | Evidence |
| --- | ---: | ---: | --- |
| 1. Rules file and how it changed | 15 | 15 | [AGENTS.md](AGENTS.md) lists the current stack, commands and constraints. [HARNESS §4](HARNESS.md#4-rules-file-timeline) traces seven changes, including the PA#3 sign-out rule and the PA#4 test-first and no-skip rules. |
| 2. Gates that run and can fail | 25 | 21 | [HARNESS §2–3](HARNESS.md#2-the-gates) documents ten commands, the hook and negative controls. [Final gate output](checks/gates-final.txt) records the clean-copy run. [Actions screenshot](checks/ci-runs.png) shows formatter and linter failure on `7596bdc` and the successful revert. Both runs are from PA#5. |
| 3. Self-review | 25 | 25 | [HARNESS §5](HARNESS.md#5-self-review) traces five incidents across PA#2–PA#4, including automated axe and HTTP tests. Each row names the observation, fix and rule. |
| 4. AI log for the whole project | 20 | 19 | [AI-LOG.md](AI-LOG.md) retains the PA#2–PA#4 entries and adds dated PA#5 work orders, changes, rejected approaches and results. The PA#5 entries record work in one workspace. |
| 5. Human gates | 10 | 9 | [HARNESS §6](HARNESS.md#6-human-gates) names the role or approving team member and the evidence for each consequential action. The tracked-tree and history gates passed. Runtime variables are documented in [the environment template](server/.env.example). |
| 6. Commit history | 5 | 3 | The ZIP includes Git history. PA#5 rules, gates, evidence and log entries are committed by work item. [HARNESS §4](HARNESS.md#4-rules-file-timeline) discloses the historical metadata changes in this copy and links the mapping. |

## What we did not manage

Actions was added in PA#5, so the screenshot cannot show runs from earlier milestones. PA#5 was implemented and verified with Codex in Hiển's workspace. The team plan records separate responsibilities, and there is no separate PA#5 rehearsal by Khoa in this evidence. Hosted CI uses Node 22 and PostgreSQL 17. The extracted-folder rehearsal used the locally installed Node 24 and PostgreSQL 18.

## What we would do differently

Enable CI with the first prototype and require one failed demonstration while the setup is new. Keep evidence and individual review records with each work order so both are available when writing the final dossier.
