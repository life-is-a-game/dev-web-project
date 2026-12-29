# PA#6 rehearsal

## Work order, 19 December 2026

The team asked Codex to sync from GitHub main first, prepare P0 and P1, and leave human decisions to the team. The baseline is `06c95ba`. The local checkout formerly pointed at `a38c782`. The audit reproduced a shared-profile failure when the Executive reloaded after a different account signed in.

Prepare a Windows launcher in `checks/pa6/` with one isolated profile per account and disposable local data. Keep the app, seed, tests, API contract and existing user profiles intact. Document the demo and the repository evidence, then append the actual run to `AI-LOG.md`. Leave team approval and individual authorship to the members.

Acceptance checks:

- Refuse an occupied demo port without resetting any database. Verify startup from a clean seed.
- Use the real UI and separate browser sessions. Create both applications live, demonstrate a blocked confirmation, resolve the conflict, reload the schedule and verify the two results.
- Check the Git diff for protected files. Run the complete gate suite on the exact presentation commit and save its output.

## Starting a rehearsal on Windows

Use a clean checkout of the team's chosen demo commit. Install Node 22, Chrome and PostgreSQL 17 with `initdb` and `pg_ctl` on PATH. The rehearsal also ran on Node 24 and PostgreSQL 18. From the directory containing `AGENTS.md`, install dependencies once and build the client.

```powershell
npm.cmd ci --ignore-scripts
npm.cmd ci --prefix client --ignore-scripts
npm.cmd ci --prefix server --ignore-scripts
npm.cmd --prefix client run build
node checks/pa6/demo.mjs --check
node checks/pa6/demo.mjs
```

The launcher uses 127.0.0.1:3001 for Express and the built client, and a fresh local PostgreSQL cluster on 55476. The clock starts at 2026-11-18 09:00. Each run uses new credentials, sample CVs and a disposable database. Leave the terminal open. Close the six browser windows after the rehearsal, then use Ctrl+C to stop and discard the run. A new launch starts from the seed. Chrome's temporary profiles live under the printed path in ignored `tmp/`. Use only the synthetic accounts.

### Explore one shared campaign

Run `node checks/pa6/demo.mjs` from the repository root. Chrome signs in six [demo accounts](../../FRONTEND.md#demo-accounts) in separate temporary profiles. Each profile receives a single-use link valid for one minute. The launcher uses the regular login API. The six windows share one campaign on port 3001. Reload a page after another account saves changes.

| Window | Starting point | Try this |
| --- | --- | --- |
| Club Executive | Application review | Review A11 and A12. Interview setup remains editable until confirmation. |
| Student A and Student C | My applications | Both start with no applications in the default demo. Submit a new application before closing. |
| Student B | My applications | Compare A09 Rejected, A10 Shortlisted and A11 Submitted. Apply for Photography from the campaign page before closing if desired. |
| Mai An | Interviewer home | Open Assigned interviews after confirmation. A10 is a Content interview. |
| Lan Chi | Interviewer home | Open Assigned interviews after confirmation. A07 is a Design interview, as is A11 if shortlisted. |

1. Open Interview Scheduling to see six proposed assignments. Regenerating with unchanged inputs keeps the same schedule. Confirmation is blocked while applications are open and reviews are pending. Interviewers cannot see CVs yet.
2. In Application review, shortlist A11 and reject A12. Review any extra applications too. On Interview Scheduling, click **Approve & Confirm Schedule**, then **Close applications now**. Choose **Regenerate schedule**, check the assignments and choose **Approve & Confirm Schedule** followed by **Confirm schedule**. Reload Assigned interviews in both profiles.
3. In Final Results, click **Mark interviews complete**. The demo uses the assigned interviewers and the normal API to populate examples for A01–A04 only if still scheduled. Reload Final Results after the terminal prints `Sample results ready`. A01 needs a decision, A02 has a private draft, A03 has a published Pass and A04 a published Fail. These example assessments and publications are final for this run.
4. Assess A10 as Mai An and A11 as Lan Chi. A07 remains available for another assessment. Reload Final Results, save the two decisions and publish them separately. Student B can reload Notifications and My applications to see each published result.

Use `--manual` to skip opening Chrome and sign in yourself, or `--check` for a disposable automated API and sign-in check. The original course walkthrough below uses the unmodified course data.

### Five-minute walk

Start with `node checks/pa6/demo.mjs --seed original` to create A10 and A11 live.

The launcher signs in all six accounts. Check each window after reloading. Keep [the sample PDF](../../server/db/sample-cv.pdf) ready. Show the entire screen.

| Target | Action and expected output |
| --- | --- |
| 0:00–0:30 | Executive previews and publishes the campaign. Show the two selected rooms and 20-minute slots. |
| 0:30–1:20 | Student B applies for Content and Design with the sample PDF, a short statement and 09:00 plus 09:20 on each form. Expect new A10 and A11. A09 already exists for Communications. |
| 1:20–2:00 | Executive reviews and shortlists A10 and A11. Reject the remaining submitted A01, A02 and A09. Show the saved note and filters. |
| 2:00–2:20 | Close applications, then generate a draft for the next day, 09:00–10:20. Expect A10 at 09:00 and A11 at 09:20. |
| 2:20–3:10 | Edit A11 to 09:00 in Room 202. Apply, save and try to confirm. Both rows must name the same applicant. Resolve A11 to 09:20 and save. For an Unassigned example, use 09:40, outside the selected availability. |
| 3:10–3:30 | Confirm and reload. Show the lock and Student B's two interviews. |
| 3:30–4:10 | Executive opens Final Results and selects Mark interviews complete. Reload the interviewer lists. Content assesses A10 and Comms assesses A11 (Design). |
| 4:10–5:00 | Reload Final Results. Save and publish Pass for A10 and Fail for A11. Student B reloads Notifications and My applications. |

### Four-minute workflow walkthrough

| Time | Evidence to open |
| --- | --- |
| 0:00–1:30 · W1 | [PA#4 work order T9 and constraints](../../archive/pa4/brief.md), [T9 log](../../AI-LOG.md#pa4), then the three commands below. The occupied port caused a TypeError. The implementation now handles the listen error first. The log rejects the initial restart observation because the old process was still serving requests. Identify any personal review decision only if you made it. |
| 1:30–2:30 · W2 | Open the saved run matching HEAD and the [T9 replay](../pa5/pa4-ci-replay.md). The replay uses archived code and identical test blobs. Show the [staged check](../pa5/policy.mjs) and unchanged test diff. The hook separates commits. Reviewers still check whether assertions changed. |
| 2:30–3:15 · W3 | Show [the profile rule](../../AGENTS.md), its addition in be95e1f and the launcher in 6f8c73f. Compare the shared-profile failure with the four successful reloads in [the browser record](browser.txt). |
| 3:15–4:00 · W4 | Show Changed and Rejected under PA#5 B3 in [AI-LOG](../../AI-LOG.md), commit a6303a7 and [the Windows failure](../pa5/integration-red.txt). For human approval see [HARNESS section 6](../../HARNESS.md#6-human-gates) and request 5 in bb35bca:brief.md. Include an independent task only after a member has performed and recorded it. |

```sh
git show 15f4a89
git diff 79f4810 dd4a1e9 -- server/src/index.js server/test/startup.test.js
git diff 15f4a89 dd4a1e9 -- server/test docs/api
```

For another change, compare the schedule regression at 1a5962d, the contract at fa7a8a3, the fix at 5804536 and updated request headers at 1e3daee. The saved revision lets the API reject an outdated write with HTTP 412.

### Final check

Run [the gates](../../HARNESS.md#3-how-to-run-them) with a disposable test database. Keep the log outside tracked files so its opening SHA matches the commit shown by `git log -1`. Check `git status` on every machine. Show any changes to the claimed rows at the start of the slot.
