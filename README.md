# ClubFlow

ClubFlow is the recruitment workspace of a student club, built over the
CSC13008 project milestones (24KTPM1). Executive, applicant and interviewer
accounts share one campaign and follow it from publication to the published
results.

## Milestones

| Milestone | What it adds | Submitted as |
| --- | --- | --- |
| PA#2 | Responsive prototype of the three Executive screens | [PA#2 archive](archive/pa2/) |
| PA#3 | React front end in `client/`, API contract in `docs/api/`, mock in `mock/` | History through `a29b7b6` |
| PA#4 | Express server that takes the mock's place on port 3001 | History through `40cbf15`, [backend guide](BACKEND.md) |
| PA#5 | Automated gates and the AI dossier | Tag `final` inside the revised ZIP. GitHub tag `pa5-final-v2`. [HARNESS.md](HARNESS.md) |

For PA#6, use the [demo setup and workflow evidence](checks/pa6/README.md) at the commit selected by the team. [Gate commands](HARNESS.md#3-how-to-run-them)

## Repository layout

```text
client/        React 19 + Vite app (React Router, HashRouter, plain CSS)
mock/          Dependency-free mock API (node mock/server.mjs, port 3001)
docs/api/      The API contract: README plus one file per resource, with examples
checks/paN/    Verification scripts and results of milestone N
tools/         The course's contract checker and its README
course/        Assignment materials: project brief, business rules, templates, rubrics per milestone
archive/paN/   Deliverables of a finished milestone that are no longer handed in
AGENTS.md      Rules file the coding assistant reads
FRONTEND.md    Team, how to run, demo accounts, routes, decisions
brief.md       The requests given to the assistant for the current milestone
AI-LOG.md      Log of assistant use, one heading per milestone
SELF_ASSESSMENT_REPORT.md
```

## Run the real API

Use Node 22 and PostgreSQL 17. Create an empty demo database and fill in
`server/.env` from [`server/.env.example`](server/.env.example). The seed resets its target schema.

```sh
npm ci --prefix client --ignore-scripts
npm ci --prefix server --ignore-scripts
npm --prefix client run build
npm --prefix server run seed
npm --prefix server start
```

Browse `http://localhost:3001`. Demo accounts and routes are in [FRONTEND.md](FRONTEND.md).

## Run the PA#3 mock

```sh
node mock/server.mjs                 # terminal 1, from the root (MOCK_MODE=normal|slow|error|empty)
cd client && npm ci --ignore-scripts && npm run dev   # terminal 2
```

Check the contract against a freshly started mock:

```sh
node tools/contract-check.mjs --base http://localhost:3001
```

Demo accounts and every route are listed in [FRONTEND.md](FRONTEND.md).
