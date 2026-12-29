import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startApi, applicationForm } from './helpers.js';

test('Distinct interview days keep matching times separate from application to assignment', async (t) => {
  const api = await startApi();
  t.after(() => api.stop());
  const exec = (method, path, body) => api.call(method, path, { as: 'exec', body });
  const { slots, duration, interviewers } = (await exec('GET', '/api/setup')).json.setup;
  const save = (interviewDates) => exec('PUT', '/api/setup', { interviewDates, slots, duration, interviewers, roomIds: ['r1'] });
  const dates = ['2026-11-24', '2026-11-27'];
  assert.equal((await save(['2026-11-23', ...dates])).status, 400);
  assert.equal((await save([...dates, dates[0]])).status, 400);
  assert.equal((await save([dates[1]])).status, 200);
  assert.equal((await save(dates)).status, 200);
  const old = await api.call('GET', '/api/applications', { as: 'studentA' });
  assert.equal(old.json.applications[0].slots[0], '2026-11-27T09:00');
  assert.deepEqual((await api.call('GET', '/api/setup', { as: 'studentA' })).json.setup.interviewDates, dates);
  const update = (id, slot) => api.call('PUT', '/api/applications/' + id, {
    as: 'studentA', form: applicationForm({ studentId: 'DEMO-A', name: 'Student A', email: 'studenta@clubflow.test',
      statement: 'Available.', slots: JSON.stringify([slot]) }),
  });
  assert.equal((await update('A01', '2026-11-25T09:00')).status, 400);
  for (const [i, id] of ['A01', 'A02'].entries()) {
    assert.equal((await update(id, dates[i] + 'T09:00')).status, 200);
    assert.equal((await exec('PATCH', '/api/applications/' + id + '/review', { status: 'shortlisted', note: '' })).status, 200);
  }
  const params = { date: dates[0], start: '09:00', end: '09:20', duration: 20 };
  const generate = (selectedDay, revision) => api.call('POST', '/api/schedule/generate', {
    as: 'exec', body: { ...params, selectedDay }, headers: revision ? { 'If-Match': revision } : {},
  });
  assert.equal((await generate('2026-11-25')).status, 400);
  const first = await generate(dates[0]);
  assert.equal(first.status, 200);
  assert.deepEqual(first.json.schedule.rows.map(row => row.start), ['2026-11-24T09:00', null]);
  const generated = await generate(dates[1], first.headers.get('etag'));
  assert.equal(generated.status, 200);
  assert.deepEqual(generated.json.schedule.rows.map(row => [row.start, row.status]), dates.map(day => [day + 'T09:00', 'Proposed']));
  const again = await generate(dates[0], generated.headers.get('etag'));
  assert.equal(again.status, 200);
  assert.deepEqual((await exec('GET', '/api/schedule')).json.schedule, generated.json.schedule);
  assert.equal((await save([dates[0], '2026-11-28'])).status, 200);
  assert.equal((await exec('GET', '/api/schedule')).json.schedule, null);
});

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
