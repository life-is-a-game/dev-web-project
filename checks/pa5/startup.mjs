import { spawn, spawnSync } from 'node:child_process';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { testEnvironment } from './test-env.mjs';

const cwd = fileURLToPath(new URL('../../server/', import.meta.url));
const env = testEnvironment();

for (const attempt of [1, 2]) {
  const seed = spawnSync(process.execPath, ['src/db/seed.js'], {
    cwd,
    env,
    stdio: 'inherit',
    timeout: 30_000,
  });
  if (seed.error) throw seed.error;
  if (seed.status !== 0) throw new Error(`Seed ${attempt} failed.`);
}

const started = performance.now();
const deadline = AbortSignal.timeout(30_000);
const child = spawn(process.execPath, ['src/index.js'], {
  cwd,
  env: { ...env, PORT: '0' },
  stdio: ['ignore', 'pipe', 'inherit'],
});
const closed = new Promise((resolve) => child.once('close', resolve));
const lines = createInterface({ input: child.stdout });

try {
  const port = await new Promise((resolve, reject) => {
    child.once('error', reject);
    closed.then((code) =>
      reject(new Error(`Server stopped with code ${code}.`)),
    );
    deadline.addEventListener('abort', () => reject(deadline.reason), {
      once: true,
    });
    lines.on('line', (line) => {
      const match = /^ClubFlow API listening on port (\d+)$/.exec(line);
      if (match) resolve(Number(match[1]));
    });
  });
  const base = `http://127.0.0.1:${port}`;
  const [page, api] = await Promise.all([
    fetch(base, { signal: deadline }),
    fetch(`${base}/api/campaign`, { signal: deadline }),
  ]);
  const [html, payload] = await Promise.all([page.text(), api.text()]);
  if (!page.ok || !html.includes('id="root"')) {
    throw new Error(`Built front end unavailable at / (HTTP ${page.status}).`);
  }
  if (!api.ok || !JSON.parse(payload).campaign?.id) {
    throw new Error(`Seeded campaign unavailable (HTTP ${api.status}).`);
  }
  console.log(
    `PASS startup: / and /api/campaign returned 200 after ${Math.round(performance.now() - started)} ms (fresh seed twice).`,
  );
} catch (error) {
  console.error(`FAIL startup: ${error.message}`);
  process.exitCode = 1;
} finally {
  child.kill();
  await closed;
  lines.close();
}
