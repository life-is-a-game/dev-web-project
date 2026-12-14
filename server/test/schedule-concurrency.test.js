import assert from 'node:assert/strict';
import { test } from 'node:test';
import { startApi } from './helpers.js';

test('Two tabs cannot overwrite or confirm a changed interview draft', async () => {
  const api = await startApi();
  try {
    const exec = (method, path, body, tag) => api.call(method, path, {
      as: 'exec', body, headers: tag ? { 'If-Match': tag } : {},
    });
    for (const [id, status] of [['A01', 'shortlisted'], ['A02', 'shortlisted'], ['A09', 'rejected']]) {
      assert.equal((await exec('PATCH', '/api/applications/' + id + '/review', { status, note: '' })).status, 200);
    }
    const day = { date: '2026-11-24', start: '09:00', end: '10:20', duration: 20 };
    assert.equal((await exec('POST', '/api/schedule/generate', day)).status, 200);
    assert.equal((await exec('POST', '/api/campaign/close')).status, 200);

    const firstTab = await exec('GET', '/api/schedule');
    const secondTab = await exec('GET', '/api/schedule');
    const firstTag = firstTab.headers.get('etag');
    const secondTag = secondTab.headers.get('etag');
    assert.ok(firstTag);
    assert.equal(secondTag, firstTag);
    const edit = (tab, changedId) => ({
      rows: tab.json.schedule.rows.map(({ applicationId, start, interviewerId, roomId }) => ({
        applicationId, start, interviewerId, roomId: applicationId === changedId ? 'r2' : roomId,
      })),
    });
    const firstEdit = edit(firstTab, 'A01');
    const secondEdit = edit(secondTab, 'A02');
    const saved = await exec('POST', '/api/schedule/save', firstEdit, firstTag);
    assert.equal(saved.status, 200);
    assert.notEqual(saved.headers.get('etag'), firstTag);

    for (const [path, body] of [
      ['/api/schedule/save', secondEdit], ['/api/schedule/check', secondEdit],
      ['/api/schedule/generate', day], ['/api/schedule/confirm', undefined],
    ]) {
      const stale = await exec('POST', path, body, secondTag);
      assert.equal(stale.status, 412, path);
      assert.equal(stale.json.error.code, 'schedule_changed', path);
    }
    assert.equal((await exec('POST', '/api/schedule/save', secondEdit)).status, 428);

    const refreshed = await exec('GET', '/api/schedule');
    assert.deepEqual(refreshed.json.schedule, saved.json.schedule);
    assert.equal(refreshed.headers.get('etag'), saved.headers.get('etag'));
    assert.equal(refreshed.json.schedule.rows[0].roomId, 'r2');
    const retry = await exec('POST', '/api/schedule/save', edit(refreshed, 'A02'), refreshed.headers.get('etag'));
    assert.equal(retry.status, 200);
    const confirmed = await exec('POST', '/api/schedule/confirm', undefined, retry.headers.get('etag'));
    assert.equal(confirmed.status, 200);
    assert.equal(confirmed.json.schedule.status, 'confirmed');
    assert.deepEqual(confirmed.json.schedule.rows.map(({ roomId }) => roomId), ['r2', 'r2']);
  } finally {
    await api.stop();
  }
});
