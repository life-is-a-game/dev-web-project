import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  chmodSync,
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = realpathSync(fileURLToPath(new URL('../../', import.meta.url)));
const temp = path.join(root, 'tmp');
mkdirSync(temp, { recursive: true });
const fixture = mkdtempSync(path.join(realpathSync(temp), 'pa5-gates-'));

function run(command, args, expected, evidence) {
  const result = spawnSync(command, args, { cwd: fixture, encoding: 'utf8' });
  if (result.error) throw result.error;
  const output = [result.stdout, result.stderr]
    .join('')
    .replaceAll(fixture, '<fixture>')
    .trim();
  console.log(`$ ${command} ${args.join(' ')}  (exit ${result.status})`);
  if (output) console.log(output);
  assert.equal(result.status, expected);
  if (evidence) assert.match(output, evidence);
}

function npm(script, expected, evidence) {
  const [command, ...prefix] =
    process.platform === 'win32'
      ? [process.env.ComSpec || 'cmd.exe', '/d', '/c', 'npm.cmd']
      : ['npm'];
  run(command, [...prefix, 'run', script], expected, evidence);
}

function commit(message, expected, evidence) {
  run(
    'git',
    ['-c', 'commit.gpgsign=false', 'commit', '-qm', message],
    expected,
    evidence,
  );
}

function policy(mode, args, expected, evidence) {
  run(
    process.execPath,
    ['checks/pa5/policy.mjs', mode, ...args],
    expected,
    evidence,
  );
}

try {
  const sources = [
    '.githooks/pre-commit',
    '.prettierrc.json',
    'eslint.config.mjs',
    'package.json',
    'client/package.json',
    'server/package.json',
    'checks/pa5/policy.mjs',
  ];
  for (const file of sources) {
    const destination = path.join(fixture, file);
    mkdirSync(path.dirname(destination), { recursive: true });
    copyFileSync(path.join(root, file), destination);
  }
  chmodSync(path.join(fixture, '.githooks/pre-commit'), 0o755);

  console.log('Formatter and linter on synthetic, isolated source');
  const source = path.join(fixture, 'checks/pa5/sample.mjs');
  writeFileSync(source, 'export const proof={value:missingPa5Value}\n');
  npm('format:check', 1, /sample\.mjs/);
  npm('lint', 1, /missingPa5Value.*no-undef/);
  writeFileSync(source, 'export const proof = { value: 1 };\n');
  npm('format:check', 0);
  npm('lint', 0);

  console.log(
    '\nStaged pre-commit policy on a synthetic, isolated Git repository',
  );
  run('git', ['init', '-q', '-b', 'main'], 0);
  run('git', ['config', 'user.name', 'ClubFlow PA5 gate fixture'], 0);
  run('git', ['config', 'user.email', 'pa5-fixture@clubflow.test'], 0);
  run('git', ['config', 'core.hooksPath', '.githooks'], 0);
  writeFileSync(
    path.join(fixture, 'README.md'),
    '# Disposable policy fixture\n',
  );
  run('git', ['add', 'README.md'], 0);
  commit('fixture baseline', 0, /PASS project policy --index/);
  policy('--tree', ['HEAD'], 0);
  policy('--history', [], 0);

  const envFile = path.join(fixture, '.env');
  writeFileSync(envFile, 'PA5_EXAMPLE_ONLY=1\n');
  run('git', ['add', '-f', '.env'], 0);
  // Removing the worktree copy must not hide the already staged blob and path.
  unlinkSync(envFile);
  commit('reject staged environment file', 1, /FAIL --index.*environment file/);
  run('git', ['reset', '-q', 'HEAD', '--', '.env'], 0);

  const server = path.join(fixture, 'server/src');
  mkdirSync(server, { recursive: true });
  writeFileSync(
    path.join(server, 'header.mjs'),
    "export const example = 'Access-Control-Allow-Origin';\n",
  );
  run('git', ['add', 'server/src/header.mjs'], 0);
  commit(
    'reject staged cross-origin header',
    1,
    /cross-origin server configuration/,
  );
  run('git', ['reset', '-q', 'HEAD', '--', 'server/src/header.mjs'], 0);

  console.log('\nTree and history policy on an isolated negative Git fixture');
  writeFileSync(envFile, 'PA5_EXAMPLE_ONLY=1\n');
  run('git', ['add', '-f', '.env'], 0);
  // Introduce a harmless prohibited filename in this disposable history only.
  run(
    'git',
    [
      '-c',
      'core.hooksPath=.no-fixture-hooks',
      '-c',
      'commit.gpgsign=false',
      'commit',
      '-qm',
      'negative fixture',
    ],
    0,
  );
  policy('--tree', ['HEAD'], 1, /environment file/);
  policy('--history', [], 1, /environment file/);
  run('git', ['rm', '-q', '.env'], 0);
  commit('remove negative fixture', 0, /PASS project policy --index/);
  policy('--tree', ['HEAD'], 0);
  policy('--history', [], 1, /environment file/);
} finally {
  if (path.dirname(realpathSync(fixture)) === temp) {
    rmSync(fixture, { recursive: true, force: true });
  }
}
