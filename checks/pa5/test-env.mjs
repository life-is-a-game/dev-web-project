import { randomBytes } from 'node:crypto';
import { mkdtempSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

export function testEnvironment() {
  const database = URL.parse(process.env.CLUBFLOW_TEST_DATABASE_URL ?? '');
  if (
    !database ||
    !['postgres:', 'postgresql:'].includes(database.protocol) ||
    !['localhost', '127.0.0.1', '[::1]'].includes(database.hostname) ||
    !/^\/clubflow_test(?:_[a-z0-9_]+)?$/.test(database.pathname) ||
    database.search ||
    database.hash
  ) {
    throw new Error(
      'Set CLUBFLOW_TEST_DATABASE_URL to a disposable local PostgreSQL database named clubflow_test or clubflow_test_<name>.',
    );
  }

  const temp = realpathSync(tmpdir());
  const uploads = mkdtempSync(path.join(temp, 'clubflow-test-uploads-'));
  process.once('exit', () => rmSync(uploads, { recursive: true, force: true }));
  return {
    ...process.env,
    DATABASE_URL: database.href,
    PGPORT: '5432',
    JWT_SECRET: randomBytes(48).toString('hex'),
    UPLOAD_DIR: uploads,
    APP_NOW: '2026-11-18T09:00',
  };
}
