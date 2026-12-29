import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startApi } from './helpers.js';

test('Adding days keeps the original draft on its announced day', async t => {
  const api = await startApi();
  t.after(() => api.stop());
  const exec = (method, path, body) => api.call(method, path, { as: 'exec', body });
  await exec('PATCH', '/api/applications/A01/review', { status: 'shortlisted', note: '' });
  const initial = await exec('POST', '/api/schedule/generate', { date: '2026-11-27', start: '09:00', end: '10:00', duration: 20 });
  const { slots, duration, interviewers } = initial.json.setup;
  for (const interviewDates of [['2026-11-24', '2026-11-27'], ['2026-11-24', '2026-11-27', '2026-11-28']]) {
    const saved = await exec('PUT', '/api/setup', { slots, duration, interviewers, roomIds: ['r1'], interviewDates });
    assert.equal(saved.status, 200);
    const { schedule } = (await exec('GET', '/api/schedule')).json;
    assert.equal(schedule.rows[0].start, '2026-11-27T09:00');
    assert.equal(schedule.rows[0].status, 'Proposed');
  }
});
