import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('../', import.meta.url));
const env = {
  ...process.env,
  CLUBFLOW_CHECK_REPORT_DIR:
    process.env.CLUBFLOW_CHECK_REPORT_DIR || 'tmp/pa5-reports',
};

const commands = [
  ['npm', 'run', 'format:check'],
  ['npm', 'run', 'lint'],
  ['node', 'checks/pa5/policy.mjs', '--tree', 'HEAD'],
  ['node', 'checks/pa5/policy.mjs', '--history'],
  ['node', '--test', 'checks/pa5/gates.test.mjs'],
  ['npm', '--prefix', 'client', 'run', 'build'],
  ['npm', '--prefix', 'client', 'test'],
  ['npm', '--prefix', 'server', 'test'],
  ['node', 'checks/pa5/startup.mjs'],
  ['node', 'checks/pa4/contract-each.mjs'],
  ['node', 'checks/pa4/backend-checks.mjs'],
];

const checked = spawnSync('git', ['rev-parse', 'HEAD'], {
  cwd,
  encoding: 'utf8',
});
if (checked.error || checked.status !== 0) {
  throw checked.error ?? new Error(checked.stderr.trim());
}
console.log(`ClubFlow PA#5 gate run for ${checked.stdout.trim()}`);
console.log(
  `Started ${new Date().toISOString()} on ${process.platform}, ${process.version}.`,
);

const failed = [];
for (const [command, ...args] of commands) {
  const display = [command, ...args].join(' ');
  console.log(`\n$ ${display}`);
  const windowsNpm = command === 'npm' && process.platform === 'win32';
  const executable = command === 'node' ? process.execPath : command;
  const options = {
    cwd,
    env,
    stdio: ['ignore', 'inherit', 'inherit'],
  };
  const result = windowsNpm
    ? spawnSync(
        process.env.ComSpec ?? 'cmd.exe',
        ['/d', '/c', ['npm.cmd', ...args].join(' ')],
        options,
      )
    : spawnSync(executable, args, options);
  if (result.error) console.error(result.error.message);
  if (result.status === 0) {
    console.log(`PASS ${display}`);
  } else {
    failed.push(display);
    console.log(`FAIL ${display} (exit ${result.status ?? result.signal})`);
  }
}

console.log(
  `\nCommands passed: ${commands.length - failed.length}/${commands.length}`,
);
process.exitCode = failed.length ? 1 : 0;
