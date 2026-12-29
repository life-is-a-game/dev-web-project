// Run from the repo root after building the client. Each run starts its own local cluster.
import { execFileSync, spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { seedWorkflow } from './workflows.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const { values: { check: checkOnly, manual, seed } } = parseArgs({
  options: { check: { type: 'boolean' }, manual: { type: 'boolean' }, seed: { type: 'string', default: 'demo' } },
});
const base = 'http://127.0.0.1:3001';
const chrome = [process.env.PROGRAMFILES, process.env.LOCALAPPDATA, process.env['PROGRAMFILES(X86)']]
  .filter(Boolean)
  .map(dir => path.join(dir, 'Google/Chrome/Application/chrome.exe'))
  .find(file => existsSync(file));

const browserEnv = { ...process.env };
const screens = {
  'u-exec': 'executive/review',
  'u-studenta': 'applicant/applications',
  'u-studentb': 'applicant/applications',
  'u-studentc': 'applicant/applications',
  'u-content': 'interviewer',
  'u-comms': 'interviewer',
};

function openProfiles(tickets) {
  const profiles = mkdtempSync(path.join(root, 'tmp', 'chrome-'));
  for (const [url, { user }] of tickets) {
    const child = spawn(chrome, [
      '--user-data-dir=' + path.join(profiles, user.id), '--no-first-run', '--no-default-browser-check',
      '--new-window', base + url,
    ], { detached: true, stdio: 'ignore', env: browserEnv });
    child.unref();
  }
  console.log('Close all four windows after the demo. Temporary profiles:', profiles);
}

async function run() {
  if (!['demo', 'original'].includes(seed)) throw new Error('Use the default demo or --seed original.');
  if (!existsSync(path.join(root, 'client/dist/index.html'))) throw new Error('Build the client first.');
  if (!checkOnly && !manual && !chrome) throw new Error('Install Chrome or use --manual.');
  const server = createServer();
  server.listen(3001, '127.0.0.1');
  await once(server, 'listening');
  mkdirSync(path.join(root, 'tmp'), { recursive: true });
  const runDir = mkdtempSync(path.join(root, 'tmp', 'demo-'));
  const cluster = path.join(runDir, 'pg');
  const password = randomBytes(24).toString('hex');
  let databaseStarted = false;
  let pool;
  try {
    const passwordFile = path.join(runDir, 'init-password');
    writeFileSync(passwordFile, password + '\n', { mode: 0o600, flag: 'wx' });
    execFileSync('initdb', ['-D', cluster, '-U', 'clubflow', '--locale=C', '-E', 'UTF8',
      '--auth=scram-sha-256', '--pwfile=' + passwordFile]);
    rmSync(passwordFile);
    execFileSync('pg_ctl', ['-D', cluster, '-l', path.join(runDir, 'postgres.log'),
      '-o', '-p 55476 -h 127.0.0.1', '-w', 'start'], { stdio: 'ignore' });
    databaseStarted = true;
    process.env.DATABASE_URL = 'postgres://clubflow:' + password + '@127.0.0.1:55476/postgres';
    process.env.UPLOAD_DIR = path.join(runDir, 'uploads');
    process.env.JWT_SECRET = randomBytes(48).toString('hex');
    process.env.APP_NOW = '2026-11-18T09:00';
    ({ pool } = await import('../../server/src/db/pool.js'));
    const { readSeed, runSeed } = await import('../../server/src/db/seed.js');
    const { createApp } = await import('../../server/src/app.js');
    const data = await readSeed();
    if (seed === 'demo') {
      // Keep the scheduling examples while leaving A and C free to apply live.
      for (const [owner, letter] of [['u-studenta', 'i'], ['u-studentc', 'j']]) {
        const id = 'u-student' + letter;
        const name = 'Student ' + letter.toUpperCase();
        const email = 'student' + letter + '@clubflow.test';
        data.users.push({ id, name, email, role: 'applicant', password: randomBytes(24).toString('hex') });
        for (const app of data.applications.filter(app => app.ownerId === owner)) {
          Object.assign(app, { ownerId: id, name, email, studentId: 'DEMO-' + letter.toUpperCase(), cvName: 'student-' + letter + '.pdf' });
        }
      }
    }
    await runSeed(data);
    const app = createApp();
    const tickets = new Map();
    server.on('request', (req, res) => {
      // Each new profile can collect its login once. No password or JWT in Chrome's command line.
      const session = tickets.get(req.url);
      if (!session || req.method !== 'GET') return app(req, res);
      tickets.delete(req.url);
      console.log('Opening', session.user.name, 'at', screens[session.user.id]);
      const value = JSON.stringify(JSON.stringify(session)).replaceAll('<', '\\u003c');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store',
        'Referrer-Policy': 'no-referrer' });
      res.end(`<!doctype html><script>
        localStorage.setItem('clubflow-pa3-session', ${value});
        location.replace('/#/${screens[session.user.id]}');
      </script>`);
    });
    const home = await fetch(base);
    const campaign = await fetch(base + '/api/campaign');
    if (!home.ok || !(await home.text()).includes('id="root"') || !(await campaign.json()).accepting) {
      throw new Error('Check the build and campaign seed.');
    }
    const sessions = await seedWorkflow(server, base, seed, checkOnly, Object.keys(screens), data.users);
    if (!manual || checkOnly) {
      for (const session of sessions) tickets.set('/' + randomBytes(24).toString('hex'), session);
      setTimeout(() => tickets.clear(), 60000).unref();
    }
    if (checkOnly) {
      for (const [url, { user }] of tickets) {
        const page = await (await fetch(base + url)).text();
        if (!page.includes('/#/' + screens[user.id]) || tickets.has(url)) throw new Error('Demo sign-in failed.');
      }
    }
    console.log('Ready at', base, 'with', seed, 'data.');
    if (!checkOnly) {
      if (!manual) openProfiles(tickets);
      console.log('Press Ctrl+C here to stop and discard this rehearsal.');
      await new Promise(resolve => {
        process.once('SIGINT', resolve);
        process.once('SIGTERM', resolve);
      });
    }
  } finally {
    server.closeAllConnections();
    server.close();
    await pool?.end();
    if (databaseStarted) execFileSync('pg_ctl', ['-D', cluster, '-m', 'fast', '-w', 'stop']);
    if (!existsSync(path.join(cluster, 'postmaster.pid'))) rmSync(runDir, { recursive: true, force: true });
  }
}

run().catch(error => {
  console.error(error.code === 'EADDRINUSE' ? 'Port 3001 is busy. Stop the old demo before retrying.' : error.message);
  process.exitCode = 1;
});
