const minutes = (time) => Number(time.slice(-5, -3)) * 60 + Number(time.slice(-2));

export function scheduleGroups(schedule, applications, day) {
  const rows = schedule?.rows ?? applications.filter(app => app.status === 'shortlisted').map(app => ({
    applicationId: app.id, name: app.name, position: app.position, status: 'Unassigned',
    reason: 'Generate a draft to check availability and assign a slot.',
  }));
  return {
    unassigned: rows.filter(row => row.status === 'Unassigned'),
    assigned: rows.filter(row => row.status !== 'Unassigned' && (!day || row.start?.startsWith(day + 'T'))),
  };
}

export function interviewSlots(setup) {
  return setup.interviewDates?.flatMap(day => setup.slots.map(time => day + 'T' + time)) ?? setup.slots;
}

export function selectedSlots(app, setup) {
  const offered = new Set(interviewSlots(setup));
  return app.slots.map(slot => {
    if (setup.interviewDates && slot.length === 5) return setup.interviewDate + 'T' + slot;
    if (!setup.interviewDates && slot.startsWith(setup.interviewDate + 'T')) return slot.slice(-5);
    return slot;
  }).filter(slot => offered.has(slot));
}

const same = (a, b) => Boolean(a && b) && a.trim().toLowerCase() === b.trim().toLowerCase();

// The API gives no owner ID, so a person is recognised by the student ID or the email of the form.
export const sameApplicant = (a, b) => same(a.studentId, b.studentId) || same(a.email, b.email);

// The combinations that would make this application Proposed, to help the Executive choose.
// The server still checks the chosen one.
export function freeAssignments(applicationId, schedule, setup, applications) {
  const find = (id) => applications.find((application) => application.id === id);
  const app = find(applicationId);
  if (!app) return [];
  const busy = schedule.rows.filter((row) => row.applicationId !== applicationId && row.start);
  const free = [];
  for (const start of selectedSlots(app, setup).sort()) {
    if (start.slice(-5) < schedule.start ||
      minutes(start) + schedule.duration > minutes(schedule.end)) continue;
    const overlapping = busy.filter((row) => row.start.slice(0, -5) === start.slice(0, -5) && Math.abs(minutes(row.start) - minutes(start)) < schedule.duration);
    if (overlapping.some((row) => {
      const other = find(row.applicationId);
      return other && sameApplicant(app, other);
    })) continue;
    for (const person of setup.interviewers) {
      if (!person.positionIds.includes(app.positionId) || !person.slots.includes(start.slice(-5)) ||
        overlapping.some((row) => row.interviewerId === person.id)) continue;
      for (const room of setup.rooms) {
        if (!room.selected || overlapping.some((row) => row.roomId === room.id)) continue;
        free.push({ start, interviewerId: person.id, roomId: room.id });
      }
    }
  }
  return free;
}

// The applicant's interviews that are in Conflict in the saved draft. Until they are resolved, another
// application of the same person should not be shortlisted. A row counts only while both sides are shortlisted.
export function applicantConflicts(app, applications, rows) {
  if (app.status === 'shortlisted') return [];
  const shortlisted = (id) => applications.find((item) => item.id === id && item.status === 'shortlisted');
  return rows.filter((row) => row.status === 'Conflict' && row.conflicts.some(shortlisted))
    .map((row) => shortlisted(row.applicationId))
    .filter((other) => other && sameApplicant(other, app));
}

const clock = (total) => String(Math.floor(total / 60)).padStart(2, '0') + ':' + String(total % 60).padStart(2, '0');

// The saved interview of an application for the review list, or null when it has none.
export function interviewState(app, schedule) {
  const row = app.status === 'shortlisted' && schedule?.rows.find((item) => item.applicationId === app.id);
  if (!row) return null;
  return {
    status: schedule.status === 'confirmed' ? 'Confirmed' : row.status,
    time: row.start ? (row.start.length > 5 ? row.start.slice(0, 10) : schedule.date) + ' · ' + row.start.slice(-5) + '–' + clock(minutes(row.start) + schedule.duration) : '',
    reason: row.reason,
  };
}

// The interviewer of an application for the review list: the one in the saved schedule or, before that, the one
// chosen by position. The choice follows the order of the server's draft; generating the schedule still decides.
export function chosenInterviewer(app, schedule, setup, applications) {
  if (app.status === 'rejected') return null;
  const row = app.status === 'shortlisted' && schedule?.rows.find((item) => item.applicationId === app.id);
  const named = row && setup.interviewers.find((person) => person.id === row.interviewerId);
  if (named) return { name: named.name, scheduled: true, reason: '' };
  const qualified = setup.interviewers.filter((person) => person.positionIds.includes(app.positionId));
  const free = schedule ? freeAssignments(app.id, schedule, setup, applications)[0] : null;
  const shared = selectedSlots(app, setup).sort()
    .map((slot) => qualified.find((person) => person.slots.includes(slot.slice(-5)))).find(Boolean);
  const person = free ? qualified.find((item) => item.id === free.interviewerId) : shared;
  return { name: person?.name ?? '', scheduled: false, reason: person ? '' : qualified.length ?
    'No interviewer shares a free time with the applicant.' : 'No interviewer covers this position.' };
}
