# ClubFlow PA#5 work orders

The 7 December 2026 request was to complete PA#5 against the course rubric, commit each work item under the previously agreed work split, use the attached AI log and self-assessment templates, and make the submission ZIP in the ignored workspace `tmp/` folder. The requested target is above 98/100. The self-assessment must be based on what can be reproduced.

Read [the PA#5 rubric](course/pa5/rubric.pdf), [submission task](course/pa5/Task.txt), [project brief](course/ClubFlow-final-project-brief.pdf), and the [AI log](course/AI-LOG-TEMPLATE.md) and [self-assessment](course/SELF_ASSESSMENT_REPORT%20template.pdf) templates. The [PA#4 brief](archive/pa4/brief.md) is kept with the previous milestone.

| Work order | Plan owner | Deliverable and completion check |
| --- | --- | --- |
| P0-H | Trần Minh Hiển | Store course materials and check the rubric against the plan. |
| P0-K | Võ Nguyên Khoa | Commit the work orders before implementing the gates. |
| B1-H | Trần Minh Hiển | Add formatting, lint and local policy gates. Confirm each can stop a synthetic bad change and passes the repaired input. |
| B1-K | Võ Nguyên Khoa | Run the same commands on GitHub pushes and PRs under Node 22 and PostgreSQL 17. Keep the Actions links and screenshot for the demonstrated red and green runs. |
| B2-K | Võ Nguyên Khoa | Document team, gates, setup and PA#4 incidents. Give each gate an exact command, introducing commit and failure evidence. |
| B2-H | Trần Minh Hiển | Document the rules timeline, earlier incidents and human steps. Append the PA#5 AI log and score each rubric row from the evidence. |
| B3-K | Võ Nguyên Khoa | Run all documented gates in a fresh copy, keep their actual output, tag the final build, and package the repository with Git history. |
| B3-H | Trần Minh Hiển | Extract the ZIP separately and verify the tag, required files, name, and startup checks. |

Keep earlier AI log entries intact. Use actual commit times, preserve previous milestones, and distinguish planned owners from who carried out each step. A gate must fail on a bad input. Use a disposable fixture or a demonstration branch and preserve the passing tests, API contract and seed. Use synthetic data and a disposable database for every automated run.

# PA#6 work orders

## P1 · Team review of the busy-port fix (T9)

**Team decision, 27 December 2026.** Claude Code pointed out two weak places in its own T9 code (`7f54105`, `00a6392`). Both members read them and rejected both.

- **Goal:** (1) the busy-port test fails by itself within 10 seconds and always stops the server it started; (2) the advice "stop the other process" appears only when the port is in use.
- **May change:** `server/test/startup.test.js` in the test commits, then `server/src/index.js` alone in the fix commit.
- **Must not change:** the assertions of the busy-port test, any other test, `docs/api/`, the seed.
- **Done:** the test for (2) is red before the fix and green after it; a server that starts despite the busy port turns the test red instead of hanging it; `npm test` has no failure.
