const minutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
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
  for (const start of setup.slots) {
    if (!app.slots.includes(start) || start < schedule.start ||
      minutes(start) + schedule.duration > minutes(schedule.end)) continue;
    const overlapping = busy.filter((row) => Math.abs(minutes(row.start) - minutes(start)) < schedule.duration);
    if (overlapping.some((row) => {
      const other = find(row.applicationId);
      return other && sameApplicant(app, other);
    })) continue;
    for (const person of setup.interviewers) {
      if (!person.positionIds.includes(app.positionId) || !person.slots.includes(start) ||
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
    time: row.start ? schedule.date + ' · ' + row.start + '–' + clock(minutes(row.start) + schedule.duration) : '',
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
  const shared = setup.slots.filter((slot) => app.slots.includes(slot))
    .map((slot) => qualified.find((person) => person.slots.includes(slot))).find(Boolean);
  const person = free ? qualified.find((item) => item.id === free.interviewerId) : shared;
  return { name: person?.name ?? '', scheduled: false, reason: person ? '' : qualified.length ?
    'No interviewer shares a free time with the applicant.' : 'No interviewer covers this position.' };
}
