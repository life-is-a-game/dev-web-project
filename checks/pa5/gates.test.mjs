import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { once } from 'node:events';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';

function fixture(t) {
  const temp = realpathSync(tmpdir());
  const root = mkdtempSync(path.join(temp, 'clubflow-gate-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));

  function write(file, body) {
    const target = path.join(root, file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, body);
  }

  for (const file of [
    'checks/pa4/contract-each.mjs',
    'checks/pa5/startup.mjs',
    'checks/pa5/test-env.mjs',
    'tools/contract-check.mjs',
  ]) {
    const source = new URL(`../../${file}`, import.meta.url);
    const target = path.join(root, file);
    mkdirSync(path.dirname(target), { recursive: true });
    copyFileSync(source, target);
  }

  const uploads = path.join(root, 'app-uploads');
  const report = path.join(root, 'reports/contract-each.json');
  const seedLog = path.join(root, 'server/seed-result.json');
  write('app-uploads/keep.pdf', 'existing fixture');
  write(
    'server/src/db/seed.js',
    `
    const fs = require('node:fs');
    const path = require('node:path');
    fs.writeFileSync(path.join(process.env.UPLOAD_DIR, 'seed.pdf'), 'fixture');
    fs.writeFileSync('seed-result.json', JSON.stringify({
      database: process.env.DATABASE_URL, uploads: process.env.UPLOAD_DIR,
    }));
  `,
  );
  write(
    'server/src/index.js',
    `
    const { createServer } = require('node:http');
    const server = createServer((req, res) => {
      if (req.url === '/') return res.end('<div id="root"></div>');
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ campaign: { id: 'fixture' } }));
    });
    server.listen(Number(process.env.PORT), () => {
      console.log('ClubFlow API listening on port ' + server.address().port);
    });
  `,
  );
  write(
    'docs/api/README.md',
    `
| Method and path | Role |
| --- | --- |
| GET /api/campaign | Public |
| GET /api/other | Public |
  `.trimStart(),
  );
  write(
    'docs/api/01-campaign.md',
    [
      '```http',
      'GET /api/campaign',
      '```',
      '',
      '```http',
      'HTTP/1.1 200 OK',
      'Content-Type: application/json',
      '',
      '{"campaign":{"id":"fixture"}}',
      '```',
      '',
    ].join('\n'),
  );

  return { root, report, seedLog, uploads };
}

function run(fixture, script, args = [], database = '') {
  return spawnSync(process.execPath, [script, ...args], {
    cwd: fixture.root,
    env: {
      ...process.env,
      DATABASE_URL: 'postgres://127.0.0.1/clubflow_app',
      UPLOAD_DIR: fixture.uploads,
      CLUBFLOW_CHECK_REPORT_DIR: path.dirname(fixture.report),
      CLUBFLOW_TEST_DATABASE_URL: database,
    },
    encoding: 'utf8',
    timeout: 15_000,
  });
}

test('startup requires a test DB and sends the seed only to disposable targets', (t) => {
  const repo = fixture(t);
  const script = 'checks/pa5/startup.mjs';
  for (const url of ['', 'postgres://127.0.0.1/clubflow_app']) {
    const rejected = run(repo, script, [], url);
    assert.equal(rejected.status, 1, rejected.stderr);
    assert.match(rejected.stderr, /CLUBFLOW_TEST_DATABASE_URL/);
    assert.equal(existsSync(repo.seedLog), false);
  }

  const database = 'postgres://127.0.0.1/clubflow_test';
  const startup = run(repo, script, [], database);
  assert.equal(startup.status, 0, startup.stderr);
  const seed = JSON.parse(readFileSync(repo.seedLog, 'utf8'));
  assert.equal(seed.database, database);
  assert.notEqual(seed.uploads, repo.uploads);
  assert.equal(existsSync(seed.uploads), false, 'clean up test uploads');
  assert.equal(existsSync(path.join(repo.uploads, 'seed.pdf')), false);
});

test('missing contract examples fail the full gate and allow a focused run', async (t) => {
  const repo = fixture(t);
  const listener = createServer().listen(0);
  await once(listener, 'listening');
  const port = String(listener.address().port);
  listener.close();
  await once(listener, 'close');

  const script = 'checks/pa4/contract-each.mjs';
  const args = ['--port', port];
  const database = 'postgres://127.0.0.1/clubflow_test';
  const full = run(repo, script, args, database);
  assert.equal(full.status, 1, full.stdout + full.stderr);
  assert.deepEqual(JSON.parse(readFileSync(repo.report, 'utf8')).uncovered, [
    'GET /api/other',
  ]);
  const focused = run(
    repo,
    script,
    [...args, '--only', '01-campaign.md'],
    database,
  );
  assert.equal(focused.status, 0, focused.stdout + focused.stderr);
});
