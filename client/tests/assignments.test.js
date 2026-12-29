import test from 'node:test';
import assert from 'node:assert/strict';
import { scheduleGroups, applicantConflicts, chosenInterviewer, freeAssignments, interviewState, sameApplicant } from '../src/domain/assignments.js';

const slots = ['09:00', '09:20', '09:40', '10:00', '10:20'];
const setup = {
  slots,
  interviewers: [
    { id: 'content', positionIds: ['content'], slots },
    { id: 'comms', positionIds: ['comms', 'design'], slots },
  ],
  rooms: [{ id: 'r1', selected: true }, { id: 'r2', selected: true }, { id: 'r3', selected: false }],
};
const app = (id, student, positionId, available) =>
  ({ id, positionId, studentId: student, email: student + '@clubflow.test', slots: available });
const applications = [
  app('A01', 'a', 'content', slots.slice(0, 4)), app('A02', 'a', 'comms', slots.slice(0, 4)),
  app('A03', 'c', 'content', ['09:20', '09:40']), app('A07', 'g', 'design', ['09:00', '09:20']),
  app('A10', 'b', 'content', slots),
];
const row = (applicationId, start, interviewerId, roomId) => ({ applicationId, start, interviewerId, roomId });
const schedule = { start: '09:00', end: '11:20', duration: 20, rows: [
  row('A01', '09:00', 'content', 'r1'), row('A02', '09:00', 'comms', 'r2'), row('A03', '09:40', 'content', 'r1'),
  row('A07', '09:20', 'comms', 'r2'), row('A10', '10:00', 'content', 'r1'),
] };
const free = (id, changes = {}) => freeAssignments(id, { ...schedule, ...changes }, setup, applications)
  .map(({ start, interviewerId, roomId }) => [start, interviewerId, roomId].join(' '));

test('Free combinations avoid the applicant, interviewer and room of every other interview', () => {
  assert.deepEqual(free('A01'), ['09:20 content r1']);
  assert.deepEqual(free('A02'), ['09:40 comms r2', '10:00 comms r2']);
});

test('Free combinations stay inside the interview window and are empty for an unknown application', () => {
  assert.deepEqual(free('A02', { end: '10:00' }), ['09:40 comms r2']);
  assert.deepEqual(free('A99'), []);
});

test('Applications of one person match by student ID or email, whatever the case', () => {
  assert.equal(sameApplicant(applications[0], applications[1]), true);
  assert.equal(sameApplicant(applications[0], { studentId: 'typo', email: 'A@ClubFlow.test' }), true);
  assert.equal(sameApplicant(applications[0], applications[2]), false);
});

test('An application waits while its applicant has a schedule conflict, and only then', () => {
  const list = applications.map((item) => ({ ...item, status: 'shortlisted' }));
  const waiting = { ...app('A12', 'a', 'design', slots), status: 'submitted' };
  const all = [...list, waiting];
  const rows = [
    { applicationId: 'A01', status: 'Conflict', conflicts: ['A02'] }, { applicationId: 'A02', status: 'Conflict', conflicts: ['A01'] },
    { applicationId: 'A10', status: 'Proposed', conflicts: [] },
  ];
  const ids = (item, from = all, saved = rows) => applicantConflicts(item, from, saved).map(({ id }) => id);
  assert.deepEqual(ids(waiting), ['A01', 'A02']);
  assert.deepEqual(ids({ ...app('A11', 'b', 'design', slots), status: 'submitted' }), []);
  assert.deepEqual(ids(list[0]), [], 'an application already shortlisted is resolved in the schedule');
  assert.deepEqual(ids(waiting, all, rows.map((item) => ({ ...item, status: 'Proposed', conflicts: [] }))), []);
  // Rejecting one side ends the conflict before the schedule is read again.
  assert.deepEqual(ids(waiting, all.map((item) => item.id === 'A02' ? { ...item, status: 'rejected' } : item)), []);
});

test('Application review reads the saved interview of a shortlisted application', () => {
  const saved = { date: '2026-11-24', duration: 20, status: 'draft', rows: [
    { ...row('A01', '09:20', 'content', 'r1'), status: 'Proposed', reason: '' },
    { ...row('A02', '09:00', 'comms', 'r2'), status: 'Conflict', reason: 'Overlaps A07 (same room).' },
    { ...row('A04', null, null, null), status: 'Unassigned', reason: 'No room is selected.' },
  ] };
  const state = (id, status = 'shortlisted', schedule = saved) => interviewState({ id, status }, schedule);
  assert.deepEqual(state('A01'), { status: 'Proposed', time: '2026-11-24 · 09:20–09:40', reason: '' });
  assert.deepEqual(state('A02'), { status: 'Conflict', time: '2026-11-24 · 09:00–09:20', reason: 'Overlaps A07 (same room).' });
  assert.deepEqual(state('A04'), { status: 'Unassigned', time: '', reason: 'No room is selected.' });
  assert.equal(state('A01', 'shortlisted', { ...saved, status: 'confirmed' }).status, 'Confirmed');
  assert.equal(state('A01', 'rejected'), null);
  assert.equal(state('A01', 'shortlisted', null), null);
});

test('An occupied room and interviewer remain available on another day at the same hour', () => {
  const days = ['2026-11-24', '2026-11-27'];
  const times = days.map(day => day + 'T09:00');
  const draft = { ...schedule, date: days[0], rows: [row('A01', times[0], 'content', 'r1')] };
  const options = freeAssignments('A02', draft, { ...setup, interviewDates: days, rooms: [setup.rooms[0]] },
    [app('A01', 'a', 'content', times), app('A02', 'a', 'content', times)]);
  assert.deepEqual(options, [{ start: times[1], interviewerId: 'content', roomId: 'r1' }]);
});

test('Application review chooses the interviewer by position until the schedule names one', () => {
  const people = { ...setup, interviewers: [
    { id: 'content', name: 'Mai An', positionIds: ['content'], slots: ['09:00', '09:20'] },
    { id: 'comms', name: 'Lan Chi', positionIds: ['comms', 'design'], slots },
    { id: 'second', name: 'Minh', positionIds: ['content'], slots },
  ] };
  const list = [
    { ...app('A01', 'a', 'content', slots), status: 'shortlisted' }, { ...app('A02', 'b', 'content', ['09:00']), status: 'submitted' },
    { ...app('A03', 'c', 'design', ['09:40']), status: 'submitted' }, { ...app('A04', 'd', 'content', ['10:20']), status: 'submitted' },
    { ...app('A05', 'e', 'photo', slots), status: 'submitted' }, { ...app('A06', 'f', 'content', slots), status: 'rejected' },
    { ...app('A07', 'g', 'content', ['23:00']), status: 'submitted' },
  ];
  const chosen = (id, saved = null) => chosenInterviewer(list.find((item) => item.id === id), saved, people, list);
  const automatic = (name) => ({ name, scheduled: false, reason: '' });
  assert.deepEqual(chosen('A02'), automatic('Mai An'));
  const dated = { ...list[1], slots: ['2026-11-27T09:00'] };
  assert.deepEqual(chosenInterviewer(dated, null, { ...people, interviewDates: ['2026-11-24', '2026-11-27'] }, [dated]),
    automatic('Mai An'));
  assert.deepEqual(chosen('A03'), automatic('Lan Chi'));
  assert.deepEqual(chosen('A04'), automatic('Minh'), 'the first one without a shared slot is passed over');
  assert.deepEqual(chosen('A05'), { name: '', scheduled: false, reason: 'No interviewer covers this position.' });
  assert.deepEqual(chosen('A07'), { name: '', scheduled: false, reason: 'No interviewer shares a free time with the applicant.' });
  assert.equal(chosen('A06'), null, 'a rejected application has no interview');

  const draft = { ...schedule, rows: [row('A01', '09:00', 'content', 'r1')] };
  assert.deepEqual(chosen('A01', draft), { name: 'Mai An', scheduled: true, reason: '' });
  assert.deepEqual(chosen('A02', draft), automatic('Minh'), 'an interviewer already busy in the draft is passed over');
  assert.deepEqual(chosen('A01', { ...draft, rows: [row('A01', '09:00', 'second', 'r1')] }),
    { name: 'Minh', scheduled: true, reason: '' }, 'a manual change in the schedule wins');
  assert.deepEqual(chosen('A01', { ...draft, rows: [row('A01', null, null, null)] }), automatic('Mai An'));
});

test('Scheduling keeps all unassigned candidates visible once, before generation and under a day filter', () => {
  const list = ['shortlisted', 'submitted', 'rejected'].map((status, i) => ({ ...applications[i], status }));
  const preview = scheduleGroups(null, list, '');
  assert.deepEqual(preview.unassigned.map(item => item.applicationId), ['A01']);
  const pending = { applicationId: 'A03', status: 'Unassigned', start: null };
  const invalid = { applicationId: 'A04', status: 'Unassigned', start: '2026-11-27T09:00' };
  const first = { applicationId: 'A01', status: 'Proposed', start: '2026-11-24T09:00' };
  const later = { applicationId: 'A02', status: 'Conflict', start: '2026-11-27T09:00' };
  const draft = { rows: [first, later, pending, invalid] };
  assert.deepEqual(scheduleGroups(draft, list, '2026-11-24'), { assigned: [first], unassigned: [pending, invalid] });
  assert.deepEqual(scheduleGroups(draft, list, ''), { assigned: [first, later], unassigned: [pending, invalid] });
  assert.deepEqual(scheduleGroups({ rows: [first] }, list, '').unassigned, []);
});

test('Two rooms are alternatives until the interviewer is booked in either room', () => {
  const people = [app('A11', 'b', 'design', ['09:20']), app('A12', 'c', 'design', ['09:20'])];
  const options = rows => freeAssignments('A11', { ...schedule, rows }, setup, people);
  assert.deepEqual(options([]).map(slot => slot.roomId), ['r1', 'r2']);
  for (const slot of options([])) assert.deepEqual(options([{ ...slot, applicationId: 'A12' }]), []);
});
