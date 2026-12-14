// Runs tools/contract-check.mjs on each docs/api file the way the graders do: before every file,
// `npm run seed` and a fresh `npm start`; then the union of covered endpoints.
//
//   node checks/pa4/contract-each.mjs [--port 3101] [--only 04-applications.md]
//
// Seed and start use CLUBFLOW_TEST_DATABASE_URL and a disposable upload directory.
// Writes contract-each.txt and contract-each.json to CLUBFLOW_CHECK_REPORT_DIR or checks/pa4/.
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { testEnvironment } from '../pa5/test-env.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const server = path.join(root, 'server');
const here = path.join(root, 'checks', 'pa4');
const reportDir = path.resolve(root, process.env.CLUBFLOW_CHECK_REPORT_DIR || here);
const arg = (name, fallback) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : fallback);
const port = arg('--port', '3101');
const base = 'http://localhost:' + port;
const only = arg('--only', null);
const files = only ? [only] :
  readdirSync(path.join(root, 'docs', 'api')).filter((name) => name.endsWith('.md') && name !== 'README.md').sort();
const env = { ...testEnvironment(), PORT: port };
mkdirSync(reportDir, { recursive: true });

async function waitForServer(child) {
  const started = Date.now();
  while (Date.now() - started < 30000) {
    if (child.exitCode !== null) throw new Error('the server stopped with code ' + child.exitCode);
    try {
      await fetch(base + '/api/campaign');
      return Date.now() - started;
    } catch { await new Promise((resolve) => setTimeout(resolve, 200)); }
  }
  throw new Error('the server did not answer within 30 s');
}

let log = '';
const summary = { files: {}, endpoints: [], covered: new Set(), fails: 0 };
for (const file of files) {
  const seed = spawnSync(process.execPath, ['src/db/seed.js'], { cwd: server, env, encoding: 'utf8' });
  if (seed.status !== 0) throw new Error('seed failed: ' + seed.stdout + seed.stderr);
  const child = spawn(process.execPath, ['src/index.js'], { cwd: server, env, stdio: 'ignore' });
  try {
    const ms = await waitForServer(child);
    const json = path.join(reportDir, '.contract-' + file + '.json');
    const run = spawnSync(process.execPath, [path.join(root, 'tools', 'contract-check.mjs'), '--base', base, '--repo', root,
      '--only', file, '--json', json], { cwd: root, encoding: 'utf8' });
    const report = JSON.parse(readFileSync(json, 'utf8'));
    rmSync(json);
    summary.endpoints = report.endpoints;
    report.covered.forEach((endpoint) => summary.covered.add(endpoint));
    summary.fails += report.fails;
    summary.files[file] = { fails: report.fails, examples: report.examples.length, startMs: ms };
    log += '=== ' + file + ' (fresh seed, server answered after ' + ms + ' ms)\n' + run.stdout + '\n';
    console.log(file.padEnd(22), report.fails ? report.fails + ' FAIL' : 'pass', '(' + report.examples.length + ' examples)');
  } finally {
    child.kill();
  }
}
const uncovered = summary.endpoints.filter((endpoint) => !summary.covered.has(endpoint));
const coverageFailed = !only && (!summary.endpoints.length || uncovered.length > 0);
const tail = 'Endpoints covered: ' + (summary.endpoints.length - uncovered.length) + '/' + summary.endpoints.length +
  (uncovered.length ? ' (missing: ' + uncovered.join(', ') + ')' : '') + '\nFAIL lines: ' + summary.fails + '\n' +
  (coverageFailed ? 'FAIL contract coverage: every endpoint in docs/api/README.md needs an example.\n' : '');
console.log(tail);
if (!only) {
  writeFileSync(path.join(reportDir, 'contract-each.txt'), log + tail);
  writeFileSync(path.join(reportDir, 'contract-each.json'), JSON.stringify({ ...summary, covered: [...summary.covered], uncovered }, null, 1) + '\n');
}
process.exitCode = summary.fails || coverageFailed ? 1 : 0;
