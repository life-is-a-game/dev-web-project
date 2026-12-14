import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const problems = new Set();
const credentials = [
  [
    'database URL with a password',
    /postgres(?:ql)?:\/\/[^:@\s/'"]+:[^@\s'"]+@/i,
  ],
  ['literal JWT secret', /\bJWT_SECRET\s*=\s*['"]?[\w+/=-]{16,}(?=['"\s]|$)/m],
  ['signed JWT', /eyJ[\w-]{10,}\.eyJ[\w-]{10,}\.[\w-]{10,}/],
  [
    'GitHub token',
    /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{50,})\b/,
  ],
  ['AWS access key', /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
  ['private key', /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/],
];

function git(args, input) {
  return execFileSync('git', args, {
    cwd: root,
    input,
    maxBuffer: 128 * 1024 * 1024,
    stdio: ['pipe', 'pipe', 'pipe'],
  });
}

function records(args) {
  return git(args).toString('utf8').split('\0').filter(Boolean);
}

function checkPath(file, location) {
  const parts = file.toLowerCase().split('/');
  if (
    parts.some((part) => part !== '.env.example' && /^\.env(?:\.|$)/.test(part))
  ) {
    problems.add(`${location}: environment file`);
  }
  if (parts.includes('uploads') || parts.includes('node_modules')) {
    problems.add(`${location}: generated upload or dependency directory`);
  }
  if (/\.(?:db|sqlite3?)$/i.test(file)) {
    problems.add(`${location}: database file`);
  }
}

function checkCredentials(text, location) {
  for (const [rule, pattern] of credentials) {
    if (pattern.test(text)) problems.add(`${location}: ${rule}`);
  }
}

function checkBlob(file, bytes) {
  if (bytes.includes(0)) return;
  const source = bytes.toString('utf8');
  checkCredentials(source, JSON.stringify(file));
  if (!file.startsWith('server/src/')) return;
  if (/\bcors\s*\(|Access-Control-Allow-Origin/i.test(source)) {
    problems.add(`${JSON.stringify(file)}: cross-origin server configuration`);
  }
  if (file.startsWith('server/src/db/')) {
    const templates = source.matchAll(/`([^`]*)`/g);
    for (const [, body] of templates) {
      if (
        /\b(?:select|insert|update|delete|alter|create|truncate)\b/i.test(
          body,
        ) &&
        body.includes('${')
      ) {
        problems.add(`${JSON.stringify(file)}: interpolated SQL template`);
      }
    }
  }
}

function checkEntries(entries) {
  const blobs = new Map();
  for (const { file, oid } of entries) {
    checkPath(file, JSON.stringify(file));
    if (oid) {
      const files = blobs.get(oid) ?? [];
      files.push(file);
      blobs.set(oid, files);
    }
  }
  if (!blobs.size) return;
  const bytes = git(
    ['cat-file', '--batch'],
    [...blobs.keys()].join('\n') + '\n',
  );
  let offset = 0;
  for (const [oid, files] of blobs) {
    const next = bytes.indexOf(10, offset);
    const [found, type, length] = bytes
      .toString('ascii', offset, next)
      .split(' ');
    const end = next + 1 + Number(length);
    if (next < 0 || found !== oid || type !== 'blob' || bytes[end] !== 10) {
      throw new Error('Git returned an unexpected blob response');
    }
    for (const file of files) checkBlob(file, bytes.subarray(next + 1, end));
    offset = end + 1;
  }
}

function entry(record) {
  const separator = record.indexOf('\t');
  return [record.slice(separator + 1), record.slice(0, separator).split(' ')];
}

function staged() {
  const changed = new Set(
    records(['diff', '--cached', '--no-renames', '--name-only', '-z']),
  );
  const entries = [];
  for (const record of records(['ls-files', '--stage', '-z'])) {
    const [file, [mode, oid, stage]] = entry(record);
    if (stage === '0' && changed.has(file)) {
      entries.push({ file, oid: mode === '160000' ? null : oid });
    }
  }
  if (
    [...changed].some((file) => file.startsWith('server/test/')) &&
    [...changed].some((file) => file.startsWith('server/src/'))
  ) {
    problems.add(
      'index: stage server tests and server implementation in separate commits',
    );
  }
  checkEntries(entries);
}

function tree(ref) {
  const oid = git([
    'rev-parse',
    '--verify',
    '--end-of-options',
    `${ref}^{tree}`,
  ])
    .toString()
    .trim();
  const entries = records(['ls-tree', '-r', '-z', '--full-tree', oid]).map(
    (record) => {
      const [file, [, type, blob]] = entry(record);
      return { file, oid: type === 'blob' ? blob : null };
    },
  );
  checkEntries(entries);
}

function history() {
  const paths = new Set(
    records([
      'log',
      '--all',
      '--full-history',
      '-m',
      '--no-renames',
      '--format=',
      '--name-only',
      '-z',
    ]),
  );
  for (const file of paths) checkPath(file, `history ${JSON.stringify(file)}`);

  const patch = git([
    'log',
    '--all',
    '--full-history',
    '-m',
    '--format=%H',
    '--no-ext-diff',
    '--no-textconv',
    '--no-renames',
    '--no-color',
    '--patch',
    '--unified=0',
  ]).toString('utf8');
  let commit = 'unknown commit';
  for (const line of patch.split('\n')) {
    if (/^[a-f0-9]{40,64}$/.test(line)) commit = line;
    if (line.startsWith('+') && !line.startsWith('+++ ')) {
      checkCredentials(line.slice(1), `history ${commit}`);
    }
  }
}

try {
  const [mode, ref, ...extra] = process.argv.slice(2);
  if (mode === '--index' && ref === undefined) staged();
  else if (mode === '--tree' && ref && extra.length === 0) tree(ref);
  else if (mode === '--history' && ref === undefined) history();
  else
    throw new Error(
      'Usage: node checks/pa5/policy.mjs --index | --tree HEAD | --history',
    );

  if (problems.size) {
    for (const problem of problems) console.error(`FAIL ${mode} ${problem}`);
    process.exitCode = 1;
  } else {
    console.log(`PASS project policy ${mode}${ref ? ` ${ref}` : ''}`);
  }
} catch {
  console.error(
    'FAIL project policy: could not complete gate; check the Git checkout and arguments',
  );
  process.exitCode = 1;
}
