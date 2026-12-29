// The campaign (docs/api/02-campaign.md) and the interview setup (docs/api/03-setup.md).
import { Router } from 'express';
import { requireRole } from '../middleware/auth.js';
import { fail, jsonBody, missing, validate } from '../middleware/errors.js';
import { pool, transaction } from '../db/pool.js';
import * as store from '../db/campaign.js';
import { closeApplications } from '../db/schedule.js';
import { campaignErrors, setupErrors } from '../services/validation.js';

export const campaignRouter = Router();
export const setupRouter = Router();

const locked = (state) => { if (state.confirmed) fail(409, 'locked', 'The schedule is confirmed.'); };
const draftAnswer = (state, draft) => ({
  campaign: store.campaignView(draft), confirmed: state.confirmed, accepting: state.accepting, now: state.now,
});

// Only the fields of the contract are kept; unknown fields are ignored.
const draftFrom = (body) => {
  const { name, club, description, opensAt, closesAt, instructions, departments, positions } = body;
  return { id: store.campaignId, name, club, description, opensAt, closesAt, instructions, departments, positions };
};

campaignRouter.get('/', async (req, res) => {
  const state = await store.loadState();
  if (!state) missing();
  res.json({ campaign: await store.publishedCampaign(pool, state), accepting: state.accepting, status: state.status });
});

// Every other campaign path is authenticated in routes/index.js and is for the Executive only.
campaignRouter.use(['/draft', '/publish', '/close'], requireRole('executive'));

campaignRouter.get('/draft', async (req, res) => {
  const state = await store.loadState();
  res.json(draftAnswer(state, state.row.draft));
});

campaignRouter.put('/draft', async (req, res) => {
  const body = jsonBody(req);
  const answer = await transaction(async (db) => {
    const state = await store.loadState(db, { lock: true });
    locked(state);
    validate(campaignErrors(body, false, state.now));
    const draft = draftFrom(body);
    await store.saveDraft(db, draft);
    return draftAnswer(state, draft);
  });
  res.json(answer);
});

campaignRouter.post('/publish', async (req, res) => {
  const body = jsonBody(req);
  const answer = await transaction(async (db) => {
    const state = await store.loadState(db, { lock: true });
    locked(state);
    // A campaign that is not closed may keep its opening date; a new or reopened one starts today or later.
    const keptOpening = state.status === 'closed' ? null : state.row.opens_at;
    validate(campaignErrors(body, true, state.now, keptOpening));
    const used = await store.positionsWithApplications(db);
    if (used.some((id) => !body.positions.some((position) => position.id === id))) {
      validate({ positions: 'Keep positions that already have applications.' });
    }
    const draft = draftFrom(body);
    if (state.row.interview_dates && draft.closesAt.slice(0, 10) >= state.row.interview_date) {
      await store.dropDraftSchedule(db);
    }
    await store.publish(db, draft);
    return draftAnswer(await store.loadState(db), draft);
  });
  res.json(answer);
});

// Closes applications now: the published closesAt (and the draft's) becomes the server's clock.
campaignRouter.post('/close', async (req, res) => {
  const answer = await transaction(async (db) => {
    const state = await store.loadState(db, { lock: true });
    locked(state);
    if (!state.accepting) fail(409, 'closed', 'Applications are already closed.');
    await closeApplications(db, state.now);
    const closed = await store.loadState(db);
    return draftAnswer(closed, closed.row.draft);
  });
  res.json(answer);
});

setupRouter.get('/', requireRole('executive', 'applicant'), async (req, res) => {
  const state = await store.loadState();
  const setup = await store.loadSetup(pool, state);
  if (req.user.role === 'applicant') {
    setup.interviewers = [];
    setup.rooms = [];
  }
  res.json({ setup, confirmed: state.confirmed });
});

setupRouter.put('/', requireRole('executive'), async (req, res) => {
  const body = jsonBody(req);
  const answer = await transaction(async (db) => {
    const state = await store.loadState(db, { lock: true });
    locked(state);
    const current = await store.loadSetup(db, state);
    const positions = (await store.publishedCampaign(db, state)).positions;
    validate(setupErrors(body, current, positions, state.row.closes_at));
    const dates = body.interviewDates?.sort() ?? (body.interviewDate === undefined ? current.interviewDates : undefined);
    const multi = dates?.length > 1 ? dates : undefined;
    const previousDays = current.interviewDates ?? [current.interviewDate];
    const removedDay = (multi || current.interviewDates) && previousDays.some(day => !multi?.includes(day));
    if (body.duration !== current.duration || removedDay) await store.dropDraftSchedule(db);
    if (multi && !current.interviewDates) await store.dateExistingSlots(db, current.interviewDate ?? multi[0]);
    await store.saveSetup(db, body);
    if (dates || body.interviewDate !== undefined) await store.setInterviewDate(db, dates?.[0] ?? body.interviewDate, multi);
    return { setup: await store.loadSetup(db, await store.loadState(db)), confirmed: state.confirmed };
  });
  res.json(answer);
});
