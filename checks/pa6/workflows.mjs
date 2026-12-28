import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

// Run only after the launcher has created its private database and loaded the course seed.
export async function seedWorkflow(server, base, seed, checkOnly, accounts) {
  const { users } = JSON.parse(await readFile(new URL('../../server/db/seed.json', import.meta.url), 'utf8'));
  const student = users.find(user => user.id === 'u-studentb');
  const sessions = new Map();
  let revision;

  async function login(userId) {
    if (!sessions.has(userId)) {
      const { email, password } = users.find(user => user.id === userId);
      const session = await request(null, 'POST', '/auth/login', { email, password });
      assert.equal(session.user.id, userId);
      sessions.set(userId, session);
    }
    return sessions.get(userId);
  }

  async function request(userId, method, path, body) {
    const headers = {};
    if (userId) headers.Authorization = 'Bearer ' + (await login(userId)).token;
    if (revision && method === 'POST' && path.startsWith('/schedule/')) headers['If-Match'] = revision;
    if (body && !(body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(body);
    }
    const response = await fetch(base + '/api' + path, { method, headers, body });
    if (response.ok && path.endsWith('/cv')) return Buffer.from(await response.arrayBuffer());
    const data = await response.json();
    if (!response.ok) throw Object.assign(new Error(`${method} ${path} (${response.status}): ${data.error.message}`),
      { code: data.error.code, status: response.status });
    if (data.schedule) revision = response.headers.get('etag');
    return data;
  }

  const executive = (method, path, body) => request('u-exec', method, path, body);
  const applications = async user => (await request(user, 'GET', '/applications')).applications;
  const screen = (id, status, note) => executive('PATCH', '/applications/' + id + '/review', { status, note });
  const profiles = await Promise.all(accounts.map(login));
  if (seed === 'original') return profiles;

  // Leave a position open for a live application even after Student B has all three screening states.
  const { campaign } = await executive('GET', '/campaign/draft');
  campaign.positions.push({
    id: 'photo', departmentId: 'creative', title: 'Photography', quota: 2,
    description: 'Photograph campus events.', requirements: 'An event photo portfolio.',
  });
  await executive('POST', '/campaign/publish', campaign);
  const { setup } = await executive('GET', '/setup');
  setup.interviewers.find(person => person.id === 'u-comms').positionIds.push('photo');
  setup.slots.push('10:20', '10:40', '11:00');
  for (const person of setup.interviewers) person.slots = setup.slots;
  await executive('PUT', '/setup', { ...setup, interviewDate: '2026-11-24', roomIds: setup.rooms.map(room => room.id) });

  const cv = await readFile(new URL('../../server/db/sample-cv.pdf', import.meta.url));
  for (const [id, owner, position, statement] of [
    ['A10', student, 'content', 'I write interviews for the campus newsletter.'],
    ['A11', student, 'design', 'I design posters and illustrations for student events.'],
    ['A12', users.find(user => user.id === 'u-studenta'), 'design', 'I created a visual identity for the book club.'],
  ]) {
    const form = new FormData();
    form.set('name', owner.name);
    form.set('studentId', owner.id === student.id ? 'DEMO-B' : 'DEMO-A');
    form.set('email', owner.email);
    form.set('positionId', position);
    form.set('statement', statement);
    form.set('slots', JSON.stringify(setup.slots));
    form.set('cv', new Blob([cv], { type: 'application/pdf' }), owner.name + '.pdf');
    assert.equal((await request(owner.id, 'POST', '/applications', form)).id, id);
  }

  for (const id of ['A01', 'A02', 'A03', 'A04', 'A07', 'A10']) {
    await screen(id, 'shortlisted', 'Portfolio reviewed. Invite to interview.');
  }
  await screen('A09', 'rejected', 'Missing a campaign announcement sample.');
  const generate = () => executive('POST', '/schedule/generate', {
    date: '2026-11-24', start: '09:00', end: '11:20', duration: setup.duration,
  });
  await generate();
  const { schedule } = await executive('POST', '/schedule/save', { rows: [
    { applicationId: 'A01', start: '09:00', interviewerId: 'u-content', roomId: 'r1' },
    { applicationId: 'A02', start: '09:00', interviewerId: 'u-comms', roomId: 'r2' },
    { applicationId: 'A03', start: '09:40', interviewerId: 'u-content', roomId: 'r1' },
    { applicationId: 'A04', start: null, interviewerId: null, roomId: null },
    { applicationId: 'A07', start: '09:20', interviewerId: 'u-comms', roomId: 'r2' },
    { applicationId: 'A10', start: '10:00', interviewerId: 'u-content', roomId: 'r1' },
  ] });
  assert.deepEqual(schedule.rows.map(row => row.status),
    ['Conflict', 'Conflict', 'Proposed', 'Unassigned', 'Proposed', 'Proposed']);
  assert.deepEqual((await applications(student.id)).map(app => app.status), ['rejected', 'shortlisted', 'submitted']);
  const pending = (await applications('u-exec')).filter(app => app.status === 'submitted');
  assert.deepEqual(pending.map(app => app.id), ['A11', 'A12']);
  assert.ok((await request(null, 'GET', '/campaign')).accepting);
  console.log('Review A11/A12, close applications and regenerate the schedule. Confirm to release interviews.');

  // Assessments become valid only after completion. Follow the actual assignments, including manual edits.
  async function seedResults() {
    const current = await applications('u-exec');
    for (const [id, rating, feedback, decision, publish] of [
      ['A01', 4, 'Concrete examples of campus reporting.'],
      ['A02', 3, 'Needs a clearer outreach plan.', 'Fail', false],
      ['A03', 5, 'Strong editorial experience and clear writing.', 'Pass', true],
      ['A04', 2, 'The announcement lacks a call to action.', 'Fail', true],
    ]) {
      const app = current.find(item => item.id === id);
      if (!app?.interview || app.assessment) continue;
      const path = '/applications/' + id;
      await request(app.interview.interviewerId, 'POST', path + '/assessment', { rating, feedback });
      if (decision) await executive('PUT', path + '/decision', { decision });
      if (publish) await executive('POST', path + '/result');
    }
    console.log('Sample results ready. Reload Final Results and Assigned interviews.');
  }

  let results;
  server.prependListener('request', (req, res) => {
    if (req.method !== 'POST' || req.url !== '/api/schedule/complete') return;
    res.once('finish', () => {
      if (res.statusCode !== 200) return;
      results = seedResults();
      results.catch(error => console.error('Could not seed sample results:', error.message));
    });
  });
  if (!checkOnly) return profiles;

  // Only advance the campaign in a disposable check run.
  for (const user of ['u-content', 'u-comms']) assert.deepEqual(await applications(user), []);
  await assert.rejects(executive('POST', '/schedule/confirm'), { status: 409, code: 'blocked' });
  await screen('A11', 'shortlisted', 'Strong portfolio.');
  await screen('A12', 'rejected', 'Missing samples.');
  await executive('POST', '/campaign/close');
  await executive('GET', '/schedule');
  await generate();
  await executive('POST', '/schedule/confirm');
  await assert.rejects(screen('A10', 'rejected', ''), { status: 409, code: 'locked' });
  await assert.rejects(request('u-content', 'POST', '/applications/A10/assessment', { rating: 4, feedback: 'Early' }),
    { status: 409, code: 'assessment_unavailable' });
  await executive('POST', '/schedule/complete');
  await results;
  const examples = (await applications('u-exec')).filter(app => app.assessment);
  assert.deepEqual(examples.map(app => [app.id, app.decision, app.result]), [
    ['A01', null, null], ['A02', 'Fail', null], ['A03', 'Pass', 'Pass'], ['A04', 'Fail', 'Fail'],
  ]);
  for (const [user, ids, rating, feedback, decision] of [
    ['u-content', ['A10'], 5, 'Engaging interview questions.', 'Pass'],
    ['u-comms', ['A07', 'A11'], 2, 'The poster needs stronger contrast.', 'Fail'],
  ]) {
    assert.deepEqual((await applications(user)).filter(app => !app.assessment).map(app => app.id), ids);
    const id = ids.at(-1);
    const path = '/applications/' + id;
    assert.deepEqual(await request(user, 'GET', path + '/cv'), cv);
    await request(user, 'POST', path + '/assessment', { rating, feedback });
    await executive('PUT', path + '/decision', { decision });
    const privateView = (await applications(student.id)).find(app => app.id === id);
    assert.equal(privateView.result, null);
    assert.ok(!('decision' in privateView) && !('assessment' in privateView));
    await executive('POST', path + '/result');
  }
  const { notifications } = await request(student.id, 'GET', '/notifications');
  assert.deepEqual(notifications.map(n => [n.applicationId, n.result]), [['A10', 'Pass'], ['A11', 'Fail']]);
  console.log('PASS screening, confirmation, assignments, assessment, publication and notifications.');
  return profiles;
}
