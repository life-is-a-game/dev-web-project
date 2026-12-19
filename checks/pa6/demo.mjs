// Run from the repo root after building the client. Each run starts its own local cluster.
import { execFileSync, spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const checkOnly = process.argv.includes('--check');
const chrome = [process.env.PROGRAMFILES, process.env.LOCALAPPDATA, process.env['PROGRAMFILES(X86)']]
  .filter(Boolean)
  .map(dir => path.join(dir, 'Google/Chrome/Application/chrome.exe'))
  .find(file => existsSync(file));

const browserEnv = { ...process.env };
function openProfiles() {
  const roles = ['executive', 'studentB', 'content', 'comms'];
  const profiles = mkdtempSync(path.join(root, 'tmp', 'chrome-'));
  for (const role of roles) {
    const child = spawn(chrome, [
      '--user-data-dir=' + path.join(profiles, role), '--no-first-run', '--no-default-browser-check',
      '--new-window', 'http://127.0.0.1:3001/#/login',
    ], { detached: true, stdio: 'ignore', env: browserEnv });
    child.unref();
  }
  console.log('Close all four windows after the demo. Temporary profiles:', profiles);
}

async function run() {
  if (!existsSync(path.join(root, 'client/dist/index.html'))) throw new Error('Build the client first.');
  if (!checkOnly && !chrome) throw new Error('Install Chrome or use the manual setup in HARNESS.md.');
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
    const { runSeed } = await import('../../server/src/db/seed.js');
    const { createApp } = await import('../../server/src/app.js');
    await runSeed();
    server.on('request', createApp());
    const base = 'http://127.0.0.1:3001';
    const home = await fetch(base);
    const campaign = await fetch(base + '/api/campaign');
    if (!home.ok || !(await home.text()).includes('id="root"') || !(await campaign.json()).accepting) {
      throw new Error('Check the build and campaign seed.');
    }
    console.log('Ready at', base, 'with a fresh campaign.');
    if (!checkOnly) {
      openProfiles();
      console.log('Sign in once per window. Press Ctrl+C here to stop and discard this rehearsal.');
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
