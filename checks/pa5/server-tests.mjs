import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { testEnvironment } from './test-env.mjs';

const result = spawnSync(
  process.execPath,
  [
    '--test',
    '--test-concurrency=1',
    ...process.argv.slice(2),
    'test/*.test.js',
  ],
  {
    cwd: fileURLToPath(new URL('../../server/', import.meta.url)),
    env: testEnvironment(),
    stdio: 'inherit',
  },
);
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
