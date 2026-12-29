import { useEffect, useRef, useState } from 'react';
import { API, useSession } from './api';
import { ActionLink, dateLabel, Empty, Feedback, Field, Form, Page, Panel, Remote, Status, useAction } from './ui';
import { freeAssignments, interviewSlots, scheduleGroups } from '../domain/assignments';
import { downloadCsv } from '../domain/utils';

function endTime(time, duration) {
  const [hours, minutes] = time.slice(-5).split(':').map(Number);
  const end = hours * 60 + minutes + duration;
  return end < 1440 ? String(Math.floor(end / 60)).padStart(2, '0') + ':' + String(end % 60).padStart(2, '0') : '23:59';
}

function nextDay(dateTime) {
  const date = new Date(dateTime.slice(0, 10) + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

function AssignmentEditor({ row, setup, date, free, unresolved, apply, cancel, action, disabled }) {
  const [form, setForm] = useState(() => ({
    start: row.start ?? '', interviewerId: row.interviewerId ?? '', roomId: row.roomId ?? '',
  }));
  const change = (key, value) => setForm((previous) => ({ ...previous, [key]: value }));
  function slotLabel(start) {
    const day = start.length > 5 ? start.slice(0, 10) : date;
    return day.split('-').reverse().join('/') + ' · ' + start.slice(-5);
  }
  const label = ({ start, interviewerId, roomId }) => [slotLabel(start), setup.interviewers.find((person) => person.id === interviewerId).name,
    setup.rooms.find((room) => room.id === roomId).name].join(' · ');
  const chosen = free.findIndex((option) => Object.keys(form).every((key) => option[key] === form[key]));
  function choose(index) {
    if (index === '') return;
    setForm(free[index]);
    for (const key of Object.keys(form)) action.clear(key);
  }
  const title = useRef(null);
  useEffect(() => { title.current.focus(); }, []);
  function submit(event) {
    event.preventDefault();
    const errors = {};
    for (const key of Object.keys(form)) if (!form[key]) errors[key] = 'Select a value.';
    if (Object.keys(errors).length) return action.invalid(errors);
    apply(row.applicationId, form);
  }
  return <Panel>
    <h2 ref={title} tabIndex={-1}>Assign interview · {row.applicationId} · {row.position}</h2>
    {unresolved ? <p className="error state" role="alert">{row.applicationId} is still {row.status === 'Conflict' ? 'in Conflict' : row.status}. {row.reason}</p> :
      row.reason && <p>{row.reason}</p>}
    <Form action={action} onSubmit={submit}>
      {free.length ? <Field as="select" label="Free combinations (choose one)" value={chosen < 0 ? '' : chosen}
        onChange={(event) => choose(event.target.value)}>
        <option value="">Choose one date, time, interviewer and room</option>
        {free.map((option, index) => <option value={index} key={label(option)}>{label(option)}</option>)}
      </Field> : <p className="state">No free combination fits this application. Move another interview first, or change the
        interview setup and regenerate the schedule.</p>}
      <div className="grid">
        <Field as="select" label="Assignment start" value={form.start} name="start"
          onChange={(event) => change('start', event.target.value)}>
          <option value="">Choose a start</option>
          {interviewSlots(setup).map((slot) => <option key={slot} value={slot}>{slotLabel(slot)}</option>)}
        </Field>
        <Field as="select" label="Interviewer" value={form.interviewerId} name="interviewerId"
          onChange={(event) => change('interviewerId', event.target.value)}>
          <option value="">Choose an interviewer</option>
          {setup.interviewers.map((person) => <option value={person.id} key={person.id}>{person.name}</option>)}
        </Field>
        <Field as="select" label="Room" value={form.roomId} name="roomId"
          onChange={(event) => change('roomId', event.target.value)}>
          <option value="">Choose a room</option>
          {setup.rooms.filter((room) => room.selected).map((room) => <option value={room.id} key={room.id}>{room.name}</option>)}
        </Field>
      </div>
      <Feedback action={{ error: action.error }} />
      <div className="actions">
        <button type="submit" disabled={disabled}>Apply assignment</button>
        <button type="button" className="secondary" disabled={action.pending} onClick={cancel}>Cancel edit</button>
      </div>
    </Form>
  </Panel>;
}

const statuses = ['Proposed', 'Conflict', 'Unassigned'];
const plain = (rows) => rows.map(({ applicationId, start, interviewerId, roomId }) => ({ applicationId, start, interviewerId, roomId }));

function ScheduleEditor({ data, campaign, accepting: initiallyAccepting, applications }) {
  const { request } = useSession();
  const [setup, setSetup] = useState(data.setup);
  const [accepting, setAccepting] = useState(initiallyAccepting);
  const [closesAt, setClosesAt] = useState(campaign.closesAt);
  const [edited, setEdited] = useState(false);
  const [schedule, setSchedule] = useState(data.schedule);
  const [revision, setRevision] = useState(data.etag);
  const [form, setForm] = useState(schedule ? {
    date: schedule.date, start: schedule.start, end: schedule.end, duration: schedule.duration,
  } : {
    date: setup.interviewDate ?? nextDay(campaign.closesAt), start: setup.slots[0] ?? '',
    end: setup.slots.length ? endTime(setup.slots.at(-1), setup.duration) : '', duration: setup.duration,
  });
  const [selectedDay, setSelectedDay] = useState('');
  const [editing, setEditing] = useState(null);
  const [unresolved, setUnresolved] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const action = useAction();
  const rowAction = useAction();
  // Unsaved edits exist only on this page: ask before a reload or a closed tab drops them.
  useEffect(() => {
    if (!edited) return;
    const warn = (event) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [edited]);
  const rows = schedule?.rows ?? [];
  const { assigned, unassigned } = scheduleGroups(schedule, applications, selectedDay);
  const available = new Map();
  if (schedule) {
    for (const row of unassigned) {
      available.set(row.applicationId, freeAssignments(row.applicationId, schedule, setup, applications));
    }
  }
  const groups = [
    { title: 'Unassigned', items: unassigned, caption: 'All interview days' },
    { title: 'Interview assignments', items: assigned, caption: selectedDay || setup.interviewDates?.join(', ') || schedule?.date },
  ];
  const confirmed = schedule?.status === 'confirmed';
  const stale = [action.error, rowAction.error].some((error) =>
    ['schedule_changed', 'schedule_revision_required', 'not_found'].includes(error?.code));
  const disabled = confirmed || stale || action.pending || rowAction.pending;
  const sharedLocked = disabled || Boolean(selectedDay && schedule);
  const counts = Object.fromEntries(statuses.map((status) =>
    [status, rows.filter((row) => row.status === status).length]));
  const editRow = rows.find((row) => row.applicationId === editing);
  const reasonFor = row => !row.start && available.get(row.applicationId)?.length
    ? 'Slots available. Choose one with Assign Slot.' : row.reason;
  const roomName = (id) => setup.rooms.find((room) => room.id === id)?.name ?? '—';
  const interviewerName = (id) => setup.interviewers.find((i) => i.id === id)?.name ?? '—';
  const duration = schedule?.duration ?? setup.duration;
  const names = (list) => list.map((row) => row.applicationId ?? row.id).join(', ');
  const blockers = [
    accepting && 'Applications are still open until ' + dateLabel(closesAt) + '.',
    schedule && schedule.date <= closesAt.slice(0, 10) &&
      'The interview date ' + schedule.date + ' is not after applications close. Choose a later date and regenerate the schedule.',
    ['Not reviewed yet', applications.filter((app) => app.status === 'submitted')],
    ['In Conflict', rows.filter((row) => row.status === 'Conflict')],
    ['Unassigned', rows.filter((row) => row.status === 'Unassigned')],
  ].map((item) => Array.isArray(item) ? item[1].length > 0 && item[0] + ': ' + names(item[1]) + '.' : item).filter(Boolean);
  function scheduleRequest(operation, body, { tag = revision, includeETag = true } = {}) {
    return request(API.schedule + '/' + operation, {
      method: 'POST', body, headers: tag ? { 'If-Match': tag } : {}, includeETag,
    });
  }
  function generate(event) {
    event.preventDefault();
    const errors = {};
    if (!form.date || form.date <= closesAt.slice(0, 10)) errors.date = 'Choose a date after applications close.';
    if (!form.start) errors.start = 'Enter a start time.';
    if (!form.end || (form.start && form.end <= form.start)) errors.end = 'End must follow start.';
    if (Object.keys(errors).length) return action.invalid(errors);
    action.run(async () => {
      const value = await scheduleRequest('generate', selectedDay ? { ...form, selectedDay } : form);
      setSchedule(value.schedule);
      setSetup(value.setup);
      setRevision(value.etag);
      setEdited(false);
      setEditing(null);
      setConfirming(false);
    }, selectedDay ? 'Draft generated for ' + selectedDay + '.' : 'Interview draft generated.');
  }
  function openEditor(id) {
    setUnresolved(false);
    setEditing(id);
  }
  function assign(id, body) {
    if (disabled) return;
    rowAction.run(async () => {
      const changed = plain(rows).map((row) => row.applicationId === id ? { ...row, ...body } : row);
      const value = await scheduleRequest('check', { rows: changed }, { includeETag: false });
      setSchedule(value.schedule);
      setEdited(true);
      // Keep the editor open while the new assignment is not valid, so that it does not look resolved.
      const valid = value.schedule.rows.find((row) => row.applicationId === id).status === 'Proposed';
      setUnresolved(!valid);
      if (valid) setEditing(null);
    }, id + ' checked. Save Changes to keep it.');
  }
  async function store() {
    const value = await scheduleRequest('save', { rows: plain(rows) });
    setSchedule(value.schedule);
    setRevision(value.etag);
    setEdited(false);
    return value.etag;
  }
  const save = () => action.run(store, 'Draft saved.');
  function confirm() {
    action.run(async () => {
      const tag = edited ? await store() : revision;
      const value = await scheduleRequest('confirm', undefined, { tag });
      setSchedule(value.schedule);
      setRevision(value.etag);
      setEditing(null);
      setConfirming(false);
    }, 'Schedule confirmed.');
  }
  function closeApplications() {
    action.run(async () => {
      const value = await request(API.campaign + '/close', { method: 'POST' });
      setAccepting(value.accepting);
      setClosesAt(value.campaign.closesAt);
    }, 'Applications closed.');
  }
  function exportSchedule() {
    downloadCsv('clubflow-schedule.csv', [
      ['Application', 'Applicant', 'Position', 'Date', 'Start', 'End', 'Interviewer', 'Room', 'Status', 'Reason', 'Conflicts'],
      ...rows.map((row) => [row.applicationId, row.name, row.position, row.start?.length > 5 ? row.start.slice(0, 10) : schedule.date, row.start?.slice(-5),
        row.start && endTime(row.start, duration), interviewerName(row.interviewerId), roomName(row.roomId),
        confirmed ? 'Confirmed' : row.status, row.reason, row.conflicts.join(', ')]),
    ]);
  }
  return <div className="stack">
    <div className="actions">
      <Status value={confirmed ? 'Confirmed' : schedule ? 'Draft' : 'No draft yet'} />
      {edited && <Status value="Unsaved changes" />}
      <span>Applications {accepting ? 'open until' : 'closed at'} {dateLabel(closesAt)}</span>
      {accepting && <ActionLink secondary to="/executive/campaign">Manage application window</ActionLink>}
    </div>
    <Panel>
      <h2>Scheduling parameters</h2>
      <Form id="generate-draft" action={action} onSubmit={generate}>
        {setup.interviewDates ? <>
          <Field as="select" name="selectedDay" label="Interview day" value={selectedDay}
            disabled={action.pending || rowAction.pending} onChange={event => {
              const day = event.target.value;
              setSelectedDay(day);
              setEditing(null);
              setConfirming(false);
              if (day && schedule) setForm({ date: schedule.date, start: schedule.start, end: schedule.end, duration: schedule.duration });
            }}>
            <option value="">All days</option>
            {setup.interviewDates.map(day => <option key={day}>{day}</option>)}
          </Field>
          <p className="muted">{selectedDay
            ? 'Only this day will be generated. Unassigned applications from all days stay visible below.'
            : 'Generation replaces assignments across all days. Choose a day to update it separately.'}</p>
        </> : <p>Interview day: {form.date}. <ActionLink secondary to="/executive/setup">Set interview days</ActionLink></p>}
        <div className="grid">
          {[['start', 'Window start'], ['end', 'Window end']]
            .map(([key, label]) => <Field key={key} label={label} type="time" value={form[key]} disabled={sharedLocked}
              name={key} onChange={(event) => setForm({ ...form, [key]: event.target.value })} />)}
          <Field as="select" label="Interview duration" value={form.duration} disabled={sharedLocked} name="duration"
            onChange={(event) => setForm({ ...form, duration: Number(event.target.value) })}>
            {[15, 20, 30].map((item) => <option value={item} key={item}>{item} minutes</option>)}
          </Field>
        </div>
        <div className="actions">
          <button type="submit" disabled={disabled || edited || !setup.slots.length}>
            {schedule ? 'Regenerate' : 'Generate'} {selectedDay || (setup.interviewDates ? 'all days' : schedule ? 'schedule' : 'draft')}</button>
          {!confirmed && <ActionLink secondary to="/executive/setup">Change slots, interviewers or rooms</ActionLink>}
        </div>
      </Form>
    </Panel>
    <dl className="metrics">
      {[['Interviews', assigned.length + (selectedDay ? 0 : unassigned.length)],
        ['Proposed', assigned.filter(row => row.status === 'Proposed').length],
        ['Conflict', assigned.filter(row => row.status === 'Conflict').length],
        [selectedDay ? 'Unassigned (all days)' : 'Unassigned', unassigned.length]].map(([label, count]) =>
        <div key={label}><dt>{confirmed && label === 'Proposed' ? 'Confirmed' : label}</dt><dd>{count}</dd></div>)}
    </dl>
    {!assigned.length && !unassigned.length && <Empty>{selectedDay ? 'No interviews scheduled for ' + selectedDay + '.' :
      'No assignments yet. Shortlist an application to schedule it.'}</Empty>}
    {groups.map(({ title, items, caption }) => items.length > 0 && <Panel key={title}>
      <h2>{title}</h2>
      <div className="table-wrap" tabIndex={0} role="region" aria-label={title}>
        <table><caption>{caption} · {items.length} applications</caption><thead><tr>
          <th scope="col">Application</th><th scope="col">Time</th><th scope="col">Interviewer</th>
          <th scope="col">Room</th><th scope="col">Status</th>{!confirmed && <th scope="col">Action</th>}
        </tr></thead><tbody>{items.map((row) => <tr key={row.applicationId}>
          <td><strong>{row.applicationId} · {row.name}</strong><br />{row.position}</td>
          <td>{row.start ? row.start.replace('T', ' ') + '–' + endTime(row.start, duration) : 'Unassigned'}</td>
          <td>{interviewerName(row.interviewerId)}</td><td>{roomName(row.roomId)}</td>
          <td><Status value={confirmed ? 'Confirmed' : row.status} />
            {reasonFor(row) && <p>{reasonFor(row)}</p>}</td>
          {!confirmed && <td>{!schedule ?
            <button type="submit" form="generate-draft" disabled={disabled}>Generate draft</button> :
            <button type="button" className="secondary" disabled={disabled} onClick={() => openEditor(row.applicationId)}>
            {row.status === 'Conflict' ? 'Resolve' : row.status === 'Unassigned' ? '+ Assign Slot' : 'Edit'}
          </button>}</td>}
        </tr>)}</tbody></table>
      </div>
    </Panel>)}
    <Feedback action={{ error: editRow ? null : rowAction.error, message: edited && !unresolved ? rowAction.message : '' }} />
    {editRow && !confirmed && <AssignmentEditor key={editing} row={{ ...editRow, reason: reasonFor(editRow) }} setup={setup} date={schedule.date} action={rowAction}
      free={available.get(editing) ?? freeAssignments(editing, schedule, setup, applications)} unresolved={unresolved}
      apply={assign} cancel={() => setEditing(null)} disabled={disabled} />}
    {edited && <p className="state">Save Changes before regenerating. Leaving this page discards unsaved changes.</p>}
    {schedule && <div className="actions">
      <button type="button" className="secondary" disabled={!rows.length} onClick={exportSchedule}>Export full schedule CSV</button>
      <button type="button" className="secondary" disabled={disabled} onClick={save}>Save Changes</button>
      <button type="button" disabled={disabled} aria-expanded={confirming} onClick={() => setConfirming(!confirming)}>Approve &amp; Confirm Schedule</button>
    </div>}
    {confirming && <Panel>
      <h2>Confirmation summary · All days</h2>
      <p>{setup.interviewDates?.join(', ') ?? schedule.date}, {duration} minutes each. {rows.length} interviews: {counts.Proposed} proposed, {counts.Conflict} in
        conflict, {counts.Unassigned} unassigned.</p>
      {blockers.length > 0 && <><p><strong>This blocks the confirmation:</strong></p>
        <ul>{blockers.map((text) => <li key={text}>{text}</li>)}</ul></>}
      {edited && <p>Your unsaved changes are saved first.</p>}
      <p>Confirmation locks the schedule, campaign and screening decisions.</p>
      <div className="actions">
        <button type="button" disabled={disabled} onClick={confirm}>Confirm schedule</button>
        {accepting && <button type="button" className="secondary" disabled={disabled} onClick={closeApplications}>Close applications now</button>}
      </div>
    </Panel>}
    <Feedback action={action} />
    {stale && <button type="button" className="secondary" onClick={() => window.location.reload()}>Reload schedule</button>}
    {confirmed && <div><ActionLink to="/executive/results">Continue to Final Results</ActionLink></div>}
  </div>;
}

export function Schedule() {
  return <Page title="Interview Scheduling" label="Executive">
    <Remote paths={[API.schedule, API.campaign, API.applications]} etagPath={API.schedule}>{(data, { campaign, accepting }, { applications }) =>
      <ScheduleEditor data={data} campaign={campaign} accepting={accepting} applications={applications} />}</Remote>
  </Page>;
}
