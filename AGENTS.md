# ClubFlow agent instructions

ClubFlow runs a single recruitment campaign. Read [brief.md](brief.md) for the current work order, [the course brief](course/ClubFlow-final-project-brief.pdf) for the rules and [the API contract](docs/api/README.md) for request and response shapes.

## Stack and layout

- Node 22, Express 5 and ES modules in `server/`. PostgreSQL 17 via `pg`. Only `server/src/config.js` reads environment variables. The schema and repeatable demo seed live in `server/db/`.
- React 19, Vite, HashRouter and plain CSS in `client/`. Use the existing relative-URL API helper. The built client is served at the API origin. `mock/` remains the PA#3 mock.
- Routes handle HTTP, middleware handles cross-cutting checks, DB modules use parameterized queries, and services hold business rules. Keep `server/`, `client/`, `mock/`, `docs/api/`, and the submitted root documents at their current paths.

## Never

- Commit .env files, database files, real CVs, uploads or credentials. Use synthetic fixtures and an isolated database. The seed resets its target schema.
- Construct SQL from request text. Bind values and select any identifiers from fixed lists. Never trust a supplied role or user ID. Verify JWTs with HS256 and require a runtime key.
- Add CORS, absolute browser API URLs or routes missing from the contract. Use the shared error shape. Keep internal notes and screening decisions out of non-Executive responses.
- Accept a CV before checking the first bytes and 5 MiB maximum. Store it under a server-generated name.
- Skip or weaken tests, lint, the contract or the seed to pass a gate. Use a separate, dated contract change when behavior must change. Add the failing rule test first, commit it, then implement, and review `git diff -- server/test docs/api`.
- Do not run installs with lifecycle scripts enabled, rewrite history, or invent authorship, prompts, check results or incident dates. Obtain the team's approval for irreversible actions on shared systems.

## PA#6 demo and checks

- Use the real API on port 3001. It serves the built React client. Vite development normally uses 5173 and proxies /api to 3001. Keep the PA#3 mock off the demo port.
- Use one independent browser profile per account. Windows in the same profile share localStorage. Reload each role after all accounts sign in and verify the correct home before continuing.
- Run the gates with CLUBFLOW_TEST_DATABASE_URL pointing at a disposable localhost database named clubflow_test or clubflow_test_<suffix>. Keep the demo database and uploads separate. Never seed a pre-existing database during a rehearsal unless the team explicitly set it aside for that purpose.
- For a demo launcher, refuse to reuse an occupied port and create fresh, isolated data. Leave the application, tests, contract and seed unchanged. Verify that the two demo applications are created through the UI, survive reload and receive their own results.

## Checks

Use the setup in [HARNESS.md](HARNESS.md#3-how-to-run-them). Run the same commands from the root as Actions:

- `npm run format:check` and `npm run lint`
- `node checks/pa5/policy.mjs --tree HEAD` and `node checks/pa5/policy.mjs --history`
- `node --test checks/pa5/gates.test.mjs`
- `npm --prefix client run build`, `npm --prefix client test`, and `npm --prefix server test`
- `node checks/pa5/startup.mjs`, `node checks/pa4/contract-each.mjs`, and `node checks/pa4/backend-checks.mjs`

Enable the staged guard with `git config core.hooksPath .githooks`. Keep a short, dated AI log entry after each work order and retain earlier entries verbatim.
