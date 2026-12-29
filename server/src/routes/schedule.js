// The interview schedule (docs/api/05-schedule.md): generate, check, save and confirm.
import { Router } from 'express';
import { requireRole } from '../middleware/auth.js';
import { fail, jsonBody, missing, validate } from '../middleware/errors.js';
import { transaction } from '../db/pool.js';
import { loadSetup, loadState, setInterviewDate } from '../db/campaign.js';
import * as store from '../db/schedule.js';
import { durations } from '../services/validation.js';
import { generateRows, isDate, isTime, scheduleRows } from '../services/scheduling.js';
import { requireScheduleRevision, scheduleRevision } from '../services/schedule-revision.js';

export const scheduleRouter = Router();
scheduleRouter.use(requireRole('executive'));

const locked = (state) => { if (state.confirmed) fail(409, 'locked', 'The schedule is confirmed.'); };

const rowView = (row) => ({
  applicationId: row.applicationId, name: row.name, position: row.position, start: row.start ?? null,
  interviewerId: row.interviewerId ?? null, roomId: row.roomId ?? null, status: row.status, reason: row.reason,
  conflicts: row.conflicts,
});

// Everything the rules need, read in one place: the state, the setup, the saved draft and the applications.
async function context(db) {
  const state = await loadState(db, { lock: true });
  const setup = await loadSetup(db, state);
  const schedule = await store.loadSchedule(db);
  const applications = await store.schedulingApplications(db);
  return { state, setup, schedule, applications };
}

const scheduleView = (schedule, rows) => ({
  date: schedule.date, start: schedule.start, end: schedule.end, duration: schedule.duration, status: schedule.status,
  rows: rows.map(rowView),
});

function answer({ setup, schedule, applications }, shown = schedule) {
  if (!shown) return { schedule: null, setup };
  return { schedule: scheduleView(shown, scheduleRows(shown, applications, setup)), setup };
}

function sendSchedule(res, data) {
  res.set('ETag', scheduleRevision(data)).json(data);
}

scheduleRouter.get('/', async (req, res) => {
  const result = await transaction(async (db) => answer(await context(db)));
  sendSchedule(res, result);
});

scheduleRouter.post('/generate', async (req, res) => {
  const { date, start, end, duration, selectedDay } = jsonBody(req);
  const result = await transaction(async (db) => {
    const ctx = await context(db);
    locked(ctx.state);
    const tag = req.get('If-Match');
    if (ctx.schedule || tag) requireScheduleRevision(tag, answer(ctx), fail);
    const fields = {};
    if (!isDate(date) || date <= ctx.state.row.closes_at.slice(0, 10)) fields.date = 'Choose a date after applications close.';
    if (ctx.setup.interviewDates && date !== ctx.setup.interviewDate) fields.date = 'Use the first configured interview day.';
    if (selectedDay !== undefined && !ctx.setup.interviewDates?.includes(selectedDay)) {
      fields.selectedDay = 'Choose a configured interview day.';
    }
    if (selectedDay && ctx.schedule && (start !== ctx.schedule.start || end !== ctx.schedule.end || duration !== ctx.schedule.duration)) {
      fields.selectedDay = 'Change the shared window and duration in All days.';
    }
    if (!isTime(start)) fields.start = 'Enter a valid start time.';
    if (!isTime(end) || (isTime(start) && end <= start)) fields.end = 'End must follow start.';
    if (!durations.includes(duration)) fields.duration = 'Choose 15, 20 or 30 minutes.';
    validate(fields);
    if (!ctx.applications.some((app) => app.status === 'shortlisted')) fail(409, 'no_shortlist', 'Shortlist an application first.');
    await store.setDuration(db, duration);
    if (!ctx.setup.interviewDates) await setInterviewDate(db, date);
    const setup = { ...ctx.setup, interviewDate: date, duration };
    const kept = selectedDay && ctx.schedule
      ? ctx.schedule.rows.filter(row => row.start && !row.start.startsWith(selectedDay + 'T')) : [];
    const schedule = { date, start, end, duration, status: 'draft', rows: kept };
    const rows = generateRows(schedule, ctx.applications, setup, selectedDay);
    await store.saveSchedule(db, { ...schedule, rows });
    return { schedule: scheduleView(schedule, rows), setup };
  });
  sendSchedule(res, result);
});

function rowErrors(rows, draftRows, setup) {
  const expected = draftRows.map((row) => row.applicationId).sort();
  const sent = Array.isArray(rows) ? rows.map((row) => row?.applicationId).sort() : [];
  if (JSON.stringify(sent) !== JSON.stringify(expected)) return { rows: 'Send each application of the draft once.' };
  const fields = {};
  for (const { start, interviewerId, roomId } of rows) {
    if (start === null && interviewerId === null && roomId === null) continue;
    const valid = setup.interviewDates
      ? typeof start === 'string' && setup.interviewDates.includes(start.slice(0, 10)) && start[10] === 'T' && isTime(start.slice(11))
      : isTime(start);
    if (!valid) fields.start = 'Choose a valid start time.';
    if (!setup.interviewers.some((person) => person.id === interviewerId)) fields.interviewerId = 'Select an interviewer.';
    if (!setup.rooms.some((room) => room.id === roomId)) fields.roomId = 'Select a room.';
  }
  return fields;
}

// check answers the edited rows and stores nothing; save stores them as the draft.
async function editRows(req, store_) {
  const { rows } = jsonBody(req);
  return transaction(async (db) => {
    const ctx = await context(db);
    locked(ctx.state);
    if (!ctx.schedule) missing();
    const draft = answer(ctx);
    const tag = req.get('If-Match');
    if (store_ || tag) requireScheduleRevision(tag, draft, fail);
    validate(rowErrors(rows, draft.schedule.rows, ctx.setup));
    const edited = {
      ...ctx.schedule,
      rows: rows.map(({ applicationId, start, interviewerId, roomId }) => ({ applicationId, start, interviewerId, roomId })),
    };
    if (store_) await store.saveRows(db, edited.rows);
    return answer(ctx, edited);
  });
}

scheduleRouter.post('/check', async (req, res) => { res.json(await editRows(req, false)); });
scheduleRouter.post('/save', async (req, res) => { sendSchedule(res, await editRows(req, true)); });

scheduleRouter.post('/confirm', async (req, res) => {
  const result = await transaction(async (db) => {
    const ctx = await context(db);
    const { state, schedule } = ctx;
    locked(state);
    if (!schedule) missing();
    const draft = answer(ctx);
    requireScheduleRevision(req.get('If-Match'), draft, fail);
    const { rows } = draft.schedule;
    const ids = [
      ...rows.filter((row) => row.status !== 'Proposed').map((row) => row.applicationId),
      ...ctx.applications.filter((app) => app.status === 'submitted').map((app) => app.id),
    ];
    const stillOpen = state.accepting || state.now < state.row.closes_at;
    if (stillOpen || schedule.date <= state.row.closes_at.slice(0, 10) || !rows.length || ids.length) {
      fail(409, 'blocked', stillOpen ? 'Close applications before confirming.' : 'Resolve the schedule before confirming.', {},
        { applicationIds: ids });
    }
    await store.setScheduleStatus(db, 'confirmed');
    return { ...draft, schedule: { ...draft.schedule, status: 'confirmed' } };
  });
  sendSchedule(res, result);
});

scheduleRouter.post('/complete', async (req, res) => {
  await transaction(async (db) => {
    const state = await loadState(db, { lock: true });
    const schedule = await store.loadSchedule(db);
    if (!state.confirmed || state.interviewsComplete) {
      fail(409, 'completion_unavailable', 'Confirm the schedule before marking interviews complete.');
    }
    await store.completeInterviews(db, (state.row.interview_dates?.at(-1) ?? schedule.date) + 'T' + schedule.end);
  });
  res.json({ completed: true });
});
