import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { startApi } from './helpers.js';

let api;
before(async () => { api = await startApi(); });
after(async () => { await api.stop(); });

const exec = (method, path, body, headers) => api.call(method, path, { as: 'exec', body, headers });
const setupOf = async (as = 'exec') => (await api.call('GET', '/api/setup', { as })).json.setup;
async function save(changes) {
  const { interviewDate, rooms, interviewers, ...setup } = await setupOf();
  return exec('PUT', '/api/setup', {
    ...setup, roomIds: rooms.filter((room) => room.selected).map((room) => room.id),
    interviewers: interviewers.map(({ id, positionIds, slots }) => ({ id, positionIds, slots })), ...changes,
  });
}

test('The Executive announces one interview date after the closing day, and an Applicant reads it', async () => {
  assert.equal((await setupOf('studentB')).interviewDate, null);
  for (const interviewDate of ['2026-11-23', '2026-11-31', '', 7]) {
    const refused = await save({ interviewDate });
    assert.equal(refused.status, 400, String(interviewDate));
    assert.deepEqual(refused.json.error.fields, { interviewDate: 'Choose a date after applications close.' });
  }
  const saved = await save({ interviewDate: '2026-11-25' });
  assert.equal(saved.status, 200);
  assert.equal(saved.json.setup.interviewDate, '2026-11-25');
  assert.equal((await setupOf('studentB')).interviewDate, '2026-11-25');
  assert.equal((await save({})).json.setup.interviewDate, '2026-11-25', 'a body without the field keeps the date');
  assert.equal((await save({ interviewDate: null })).json.setup.interviewDate, null);
});

test('Generating announces its date, and a new date in the setup moves the draft and keeps its rows', async () => {
  assert.equal((await exec('PATCH', '/api/applications/A01/review', { status: 'shortlisted', note: '' })).status, 200);
  const generated = await exec('POST', '/api/schedule/generate', { date: '2026-11-24', start: '09:00', end: '10:20', duration: 20 });
  assert.equal(generated.status, 200);
  assert.equal(generated.json.setup.interviewDate, '2026-11-24');
  assert.equal((await setupOf('studentB')).interviewDate, '2026-11-24');
  assert.equal((await save({ interviewDate: '2026-11-26' })).status, 200);
  const { schedule } = (await exec('GET', '/api/schedule')).json;
  assert.deepEqual(schedule, { ...generated.json.schedule, date: '2026-11-26' });
});

test('Publishing a later closing day clears a date it reaches, and keeps a date that is still after it', async () => {
  const { id, ...campaign } = (await exec('GET', '/api/campaign/draft')).json.campaign;
  assert.equal((await exec('POST', '/api/campaign/publish', { ...campaign, closesAt: '2026-11-25T17:00' })).status, 200);
  assert.equal((await setupOf()).interviewDate, '2026-11-26');
  assert.equal((await exec('POST', '/api/campaign/publish', { ...campaign, closesAt: '2026-11-26T08:00' })).status, 200);
  assert.equal((await setupOf()).interviewDate, null);
});
