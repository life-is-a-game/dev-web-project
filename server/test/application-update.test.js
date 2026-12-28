import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { config } from '../src/config.js';
import { applicationForm, pdfBytes, startApi } from './helpers.js';

let api;
before(async () => { api = await startApi(); });
after(async () => { await api.stop(); });

const fields = (changes = {}) => ({
  studentId: 'DEMO-A', name: 'Student A', email: 'studenta@clubflow.test', statement: 'Updated.', slots: '["09:20"]', ...changes,
});
const update = (id, as, changes, cv) => api.call('PUT', '/api/applications/' + id, { as, form: applicationForm(fields(changes), cv) });
const row = async (id) => (await api.db.query('SELECT * FROM applications WHERE id = $1', [id])).rows[0];
const review = (id, status) => api.call('PATCH', '/api/applications/' + id + '/review', { as: 'exec', body: { status, note: '' } });

test('An applicant changes a submitted application; without a file the CV stays, and other columns never change', async () => {
  const before = await row('A01');
  const answer = await update('A01', 'studentA', { positionId: 'design', status: 'shortlisted', ownerId: 'u-studentb', note: 'mine' });
  assert.equal(answer.status, 200);
  assert.equal(answer.json.application.statement, 'Updated.');
  assert.deepEqual(answer.json.application.slots, ['09:20']);
  assert.doesNotMatch(answer.text, /"note"|"decision"|"assessment"/);
  assert.deepEqual(await row('A01'), { ...before, statement: 'Updated.', slots: ['09:20'] });
});

test('A new CV replaces the stored one under a name the server makes, and the old file is removed', async () => {
  const before = await row('A01');
  const files = (await readdir(config.uploadDir)).length;
  const bytes = pdfBytes(2048);
  assert.equal((await update('A01', 'studentA', {}, { bytes, name: '../../new.pdf' })).status, 200);
  const changed = await row('A01');
  assert.equal(changed.cv_name, 'new.pdf');
  assert.match(changed.cv_file, /^[0-9a-f-]{36}\.pdf$/);
  assert.ok((await readFile(path.join(config.uploadDir, changed.cv_file))).equals(bytes));
  const names = await readdir(config.uploadDir);
  assert.equal(names.length, files);
  assert.ok(!names.includes(before.cv_file));
});

test('A wrong field or a file that is not a PDF gets 400 per field and changes nothing', async () => {
  const before = await row('A01');
  const files = await readdir(config.uploadDir);
  const answer = await update('A01', 'studentA', { email: 'no', statement: '', slots: '["08:00"]' }, { bytes: Buffer.from('<html>'), name: 'cv.pdf' });
  assert.equal(answer.status, 400);
  assert.deepEqual(Object.keys(answer.json.error.fields).sort(), ['cv', 'email', 'slots', 'statement']);
  assert.deepEqual(await row('A01'), before);
  assert.deepEqual(await readdir(config.uploadDir), files);
});

test('Only the owner may update: another applicant and the other roles get 403, an unknown id 404', async () => {
  const before = await row('A01');
  for (const as of ['studentB', 'exec', 'int-content']) {
    const answer = await update('A01', as);
    assert.equal(answer.status, 403, as);
    assert.equal(answer.json.error.code, 'forbidden');
  }
  assert.equal((await update('A99', 'studentA')).status, 404);
  assert.deepEqual(await row('A01'), before);
});

test('A shortlisted or rejected application gets 409 reviewed, and a closed campaign 409 closed', async () => {
  for (const status of ['shortlisted', 'rejected']) {
    assert.equal((await review('A02', status)).status, 200);
    const before = await row('A02');
    const answer = await update('A02', 'studentA', { email: 'no' }, { bytes: pdfBytes() });
    assert.equal(answer.status, 409);
    assert.equal(answer.json.error.code, 'reviewed');
    assert.deepEqual(await row('A02'), before);
  }
  assert.equal((await api.call('POST', '/api/campaign/close', { as: 'exec' })).status, 200);
  const closed = await update('A01', 'studentA', { email: 'no' });
  assert.equal(closed.status, 409);
  assert.equal(closed.json.error.code, 'closed');
});
