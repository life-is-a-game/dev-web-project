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
| Check client validation and scheduling | Node test runner · `npm --prefix client test` | Local command and CI | `0829208` | [Integration proof](checks/pa5/integration-red.txt). |
| Check server contract and business rules through HTTP | Node test runner · `npm --prefix server test` | Local command and CI | `c9260e3` establishes the server and test entry point. | `15f4a89` added the red occupied-port case. [Integration proof](checks/pa5/integration-red.txt) also exercises the final command. |
| Seed twice and verify the built UI and the seeded API start together within 30 seconds | Node + HTTP · `node checks/pa5/startup.mjs` | Local command and CI | `a92e38a` | [Integration proof](checks/pa5/integration-red.txt). |
| Check each API contract file against a fresh seed | Course contract checker · `node checks/pa4/contract-each.mjs` | Local command and CI | `4ece4cc` | [Integration proof](checks/pa5/integration-red.txt). |
| Exercise the examples in BACKEND.md from freshly seeded states | Course contract checker + Node · `node checks/pa4/backend-checks.mjs` | Local command and CI | `2fbb4c3` | [Integration proof](checks/pa5/integration-red.txt). |

The hook can be reproduced with `node checks/pa5/prove-local-gates.mjs` after installing the root dependencies. Its files and commits are created in disposable fixtures.

GitHub Actions rejected the demonstration commit `7596bdc` in the formatter and linter jobs. The integration and policy jobs passed. Revert `1f379d3` removed the synthetic file, and the next run passed. [Red run](https://github.com/life-is-a-game/dev-web-project/actions/runs/47795490717) · [Green run](https://github.com/life-is-a-game/dev-web-project/actions/runs/47795940337) · [Actions screenshot](checks/ci-runs.png)

The screenshot covers two PA#5 runs. The first workflow was committed during PA#5, and the repository contains no Actions runs from earlier milestones.

## 3. How to run them

Clone the repository, check out the annotated `final` tag, and use Node 22 and a fresh PostgreSQL 17 database. The seed resets its target schema.

```sh
git clone https://github.com/life-is-a-game/dev-web-project.git
cd dev-web-project
git checkout final
npm ci --ignore-scripts
npm ci --prefix client --ignore-scripts
npm ci --prefix server --ignore-scripts
```

For a disposable database, run the following and wait for `docker exec clubflow-pa5-db pg_isready -U postgres -d clubflow_pa5` to report that it is ready. An existing PostgreSQL 17 installation with a dedicated empty database also works.

```sh
docker run --rm -d --name clubflow-pa5-db -e POSTGRES_DB=clubflow_pa5 -e POSTGRES_HOST_AUTH_METHOD=trust -p 127.0.0.1:55475:5432 postgres:17
```

Copy [`server/.env.example`](server/.env.example) to `server/.env`. Set `DATABASE_URL` to `postgres://postgres@127.0.0.1:55475/clubflow_pa5` for the container above. Generate a fresh local `JWT_SECRET` with `node -p "require('node:crypto').randomBytes(48).toString('hex')"`. Keep `PORT=3001`, `UPLOAD_DIR=uploads` and `APP_NOW=2026-11-18T09:00` for the seeded demo.

```sh
npm run format:check
npm run lint
node checks/pa5/policy.mjs --tree HEAD
node checks/pa5/policy.mjs --history
npm --prefix client run build
npm --prefix client test
npm --prefix server test
node checks/pa5/startup.mjs
CLUBFLOW_CHECK_REPORT_DIR=tmp/pa5-reports node checks/pa4/contract-each.mjs
CLUBFLOW_CHECK_REPORT_DIR=tmp/pa5-reports node checks/pa4/backend-checks.mjs
```

On PowerShell, set `$env:CLUBFLOW_CHECK_REPORT_DIR = 'tmp/pa5-reports'` once and run the two Node commands without the environment prefix. The contract and BACKEND checkers also use local ports 3101 and 3102. `node checks/gates.mjs` runs the same ten commands in order and sets the ignored reports directory by default. Enable the automatic hook in a writable checkout with `git config core.hooksPath .githooks`.

Run `npm --prefix server run seed`, then `npm --prefix server start` and open `http://localhost:3001` for the PA#6 demo. [GitHub Actions](https://github.com/life-is-a-game/dev-web-project/actions)
