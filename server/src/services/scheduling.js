const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;
export const isTime = (value) => typeof value === 'string' && timePattern.test(value);

export function isDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(+date) && date.toISOString().slice(0, 10) === value;
}

export const isDateTime = (value) => typeof value === 'string' && value.length === 16 &&
  value[10] === 'T' && isDate(value.slice(0, 10)) && isTime(value.slice(11));

const minutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
export const endTime = (time, duration) => {
  const end = minutes(time) + duration;
  return String(Math.floor(end / 60)).padStart(2, '0') + ':' + String(end % 60).padStart(2, '0');
};

// Legacy time-only availability belongs to the first interview day.
function availableStarts(app, schedule, setup) {
  const starts = new Set();
  for (const slot of app.slots) {
    const time = slot.slice(-5);
    const day = slot.length > 5 ? slot.slice(0, 10) : schedule.date;
    if (!(setup.interviewDates ?? [schedule.date]).includes(day) || !setup.slots.includes(time) ||
      time < schedule.start || endTime(time, schedule.duration) > schedule.end) continue;
    starts.add(setup.interviewDates ? day + 'T' + time : time);
  }
  return starts;
}

export function scheduleRows(schedule, applications, setup) {
  const eligible = applications.filter((application) => application.status === 'shortlisted');
  const rows = eligible.map((app) => {
    const existing = schedule.rows.find((row) => row.applicationId === app.id);
    const assignment = existing ?? { start: null, interviewerId: null, roomId: null };
    const interviewer = setup.interviewers.find((person) => person.id === assignment.interviewerId);
    const room = setup.rooms.find((candidate) => candidate.id === assignment.roomId && candidate.selected);
    let reason = '';
    if (!assignment.start) {
      const qualified = setup.interviewers.filter((person) => person.positionIds.includes(app.positionId));
      const eligibleTimes = [...availableStarts(app, schedule, setup)];
      if (!qualified.length) reason = 'No interviewer is assigned to this position.';
      else if (!setup.rooms.some((candidate) => candidate.selected)) reason = 'No room is selected.';
      else if (!eligibleTimes.some((slot) => qualified.some((person) => person.slots.includes(slot.slice(-5))))) {
        reason = 'No shared availability fits the interview window.';
      } else reason = 'No free combination. Assign a slot manually.';
    } else if (!availableStarts(app, schedule, setup).has(assignment.start)) {
      reason = 'The slot is outside applicant availability or the interview window.';
    } else if (!interviewer?.positionIds.includes(app.positionId) || !interviewer.slots.includes(assignment.start.slice(-5))) {
      reason = 'The interviewer is unavailable or does not cover this position.';
    } else if (!room) reason = 'Select an available room from interview setup.';
    return { ...assignment, applicationId: app.id, name: app.name, position: app.position,
      status: reason ? 'Unassigned' : 'Proposed', reason, conflicts: [] };
  });
  for (const row of rows) {
    if (!row.start) continue;
    const ownerOf = (entry) => eligible.find((app) => app.id === entry.applicationId).ownerId;
    const overlaps = rows.filter((other) => other !== row && other.start &&
      row.start.slice(0, -5) === other.start.slice(0, -5) &&
      Math.abs(minutes(row.start.slice(-5)) - minutes(other.start.slice(-5))) < schedule.duration)
      .map((other) => ({ id: other.applicationId, shared: [
        ownerOf(other) === ownerOf(row) && 'applicant',
        other.interviewerId === row.interviewerId && 'interviewer',
        other.roomId === row.roomId && 'room',
      ].filter(Boolean) })).filter(({ shared }) => shared.length);
    if (overlaps.length) {
      row.status = 'Conflict';
      row.reason = 'Overlaps ' + overlaps.map(({ id, shared }) => id + ' (same ' + shared.join(', ') + ')').join(' and ') + '.';
      row.conflicts = overlaps.map(({ id }) => id);
    }
  }
  return rows;
}

export function generateRows(schedule, applications, setup, selectedDay) {
  for (const app of applications.filter((application) => application.status === 'shortlisted')) {
    if (schedule.rows.some(row => row.applicationId === app.id)) continue;
    const interviewers = setup.interviewers.filter((person) => person.positionIds.includes(app.positionId));
    const rooms = setup.rooms.filter((room) => room.selected);
    const slots = [...availableStarts(app, schedule, setup)].sort();
    let assignment;
    for (const start of slots) {
      if (selectedDay && !start.startsWith(selectedDay + 'T')) continue;
      for (const person of interviewers) {
        if (!person.slots.includes(start.slice(-5))) continue;
        for (const room of rooms) {
          const candidate = { applicationId: app.id, start, interviewerId: person.id, roomId: room.id };
          const trial = { ...schedule, rows: [...schedule.rows, candidate] };
          if (scheduleRows(trial, applications, setup).find((row) => row.applicationId === app.id)?.status === 'Proposed') {
            assignment = candidate;
            break;
          }
        }
        if (assignment) break;
      }
      if (assignment) break;
    }
    if (assignment) schedule.rows.push(assignment);
  }
  return scheduleRows(schedule, applications, setup);
}
