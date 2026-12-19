# PA#6 rehearsal

## Work order, 19 December 2026

The team asked Codex to sync from GitHub main first, prepare P0 and P1, and leave human decisions to the team. The baseline is `06c95ba`. The local checkout formerly pointed at `a38c782`. The audit reproduced a shared-profile failure when the Executive reloaded after a different account signed in.

Prepare a Windows launcher in `checks/pa6/` with one isolated profile per account and disposable local data. Keep the app, seed, tests, API contract and existing user profiles intact. Document the demo and the repository evidence, then append the actual run to `AI-LOG.md`. Leave team approval and individual authorship to the members.

Acceptance checks:

- Refuse an occupied demo port without resetting any database. Verify startup from a clean seed.
- Use the real UI and separate browser sessions. Create both applications live, demonstrate a blocked confirmation, resolve the conflict, reload the schedule and verify the two results.
- Check the Git diff for protected files. Run the complete gate suite on the exact presentation commit and save its output.
