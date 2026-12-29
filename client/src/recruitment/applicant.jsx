import { selectedSlots } from '../domain/assignments';
import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { API, applicationPath, useSession } from './api';
import { WaitForCampaign } from './entry';
import { ActionLink, Choices, choices, CvButton, dateLabel, Empty, Feedback, Field, Form, Page, Panel, Remote, Status, useAction, validEmail } from './ui';

// With `existing`, an application that is not reviewed yet: the form starts from its answers and updates it.
function ApplyForm({ position, campaign, setup, existing }) {
  const { slots, interviewDate, duration } = setup;
  const { user, request } = useSession();
  const navigate = useNavigate();
  const action = useAction();
  const [form, setForm] = useState(() => existing ? {
    name: existing.name, studentId: existing.studentId, email: existing.email, statement: existing.statement,
    slots: selectedSlots(existing, setup), cv: null,
  } : { name: user.name, studentId: '', email: '', statement: '', slots: [], cv: null });
  const wordCount = form.statement.trim().split(/\s+/).filter(Boolean).length;
  const change = (key, value) => setForm((previous) => ({ ...previous, [key]: value }));
  async function submit(event) {
    event.preventDefault();
    const errors = {};
    if (!form.name.trim() || form.name.length > 120) errors.name = 'Enter your name.';
    if (!form.studentId.trim() || form.studentId.length > 40) errors.studentId = 'Enter your student ID.';
    if (!validEmail(form.email.trim())) errors.email = 'Enter a valid email.';
    if (!wordCount) errors.statement = 'Enter a statement of 1–300 words.';
    else if (wordCount > 300) errors.statement = 'Use at most 300 words; this has ' + wordCount + '.';
    if (!form.slots.length) errors.slots = 'Choose at least one interview slot.';
    if (!form.cv) {
      if (!existing) errors.cv = 'Choose your CV.';
    } else if (!/\.pdf$/i.test(form.cv.name) || (form.cv.type && form.cv.type !== 'application/pdf')) errors.cv = 'The CV must be a PDF file.';
    else if (form.cv.size > 5 * 1024 * 1024) errors.cv = 'The CV must be at most 5 MB.';
    if (Object.keys(errors).length) return action.invalid(errors);
    const body = new FormData();
    for (const key of ['name', 'studentId', 'email', 'statement']) body.set(key, form[key]);
    if (form.cv) body.set('cv', form.cv);
    body.set('slots', JSON.stringify(form.slots));
    if (!existing) body.set('positionId', position.id);
    await action.run(async () => {
      if (existing) {
        await request(applicationPath(existing.id), { method: 'PUT', body });
        navigate('/applicant/applications/' + existing.id, { state: { message: 'Application updated.' } });
        return;
      }
      try {
        const { id } = await request(API.applications, { method: 'POST', body });
        navigate('/applicant/applications/' + id, { state: { message: 'Application submitted.' } });
      } catch (error) {
        if (error.code !== 'duplicate' || !error.details?.id) throw error;
        navigate('/applicant/applications/' + error.details.id, {
          state: { message: 'You already applied for this position. Your existing application is shown below.' },
        });
      }
    });
  }
  return <Form action={action} className="stack" onSubmit={submit}>
    <Panel>
      <h2>{position.title}</h2>
      <p>{campaign.name} · Applications close {dateLabel(campaign.closesAt)}</p>
      {existing && <p className="state">You applied on {dateLabel(existing.submittedAt)} ({existing.id}). You can change your answers until the application is reviewed.</p>}
      <div className="grid">
        <Field label="Full name" value={form.name} name="name" maxLength={120}
          onChange={(event) => change('name', event.target.value)} />
        <Field label="Student ID" value={form.studentId} name="studentId" maxLength={40}
          onChange={(event) => change('studentId', event.target.value)} />
        <Field label="Email" type="email" value={form.email} name="email" maxLength={254}
          onChange={(event) => change('email', event.target.value)} />
      </div>
      <Field label="Motivation statement" as="textarea" value={form.statement} name="statement"
        onChange={(event) => change('statement', event.target.value)} />
      <p className="muted">{wordCount} / 300 words</p>
      {existing && <><p><strong>Current CV:</strong> {existing.cvName}. Choose a file only to replace it.</p><CvButton application={existing} /></>}
      <Field label={existing ? 'New CV (PDF, up to 5 MB, optional)' : 'CV (PDF, up to 5 MB)'} type="file" accept=".pdf,application/pdf"
        name="cv" onChange={(event) => change('cv', event.target.files[0])} />
      <p className="state">Each interview takes {duration} minutes. Select every day and time you can attend.
        {!interviewDate && ' The club has not announced the interview date yet.'}</p>
      {(setup.interviewDates ?? [interviewDate]).map(day =>
        <Choices key={day ?? 'pending'} legend={day ? 'Available on ' + day : 'Interview availability'}
          selected={form.slots} items={setup.interviewDates
            ? slots.map(time => ({ value: day + 'T' + time, label: time })) : choices(slots)}
          name="slots" change={(value) => change('slots', value)} />)}
    </Panel>
    <Feedback action={action} />
    <div className="actions">
      <button type="submit" disabled={action.pending}>{existing ? action.pending ? 'Updating…' : 'Update application' : action.pending ? 'Submitting…' : 'Submit application'}</button>
      <ActionLink to="/applicant/applications" secondary>My applications</ActionLink>
    </div>
  </Form>;
}

export function Apply() {
  const { positionId } = useParams();
  return <Page title="Apply for a position" label="Applicant">
    <Remote paths={[API.campaign, API.setup, API.applications]}>{({ campaign, status }, { setup }, { applications }) => {
      if (status === 'closed') return <WaitForCampaign />;
      if (status === 'upcoming') return <Empty>Applications open on {dateLabel(campaign.opensAt)}. <Link to="/">View the campaign</Link>.</Empty>;
      const position = campaign.positions.find((row) => row.id === positionId);
      const existing = applications.find((app) => app.positionId === positionId);
      if (existing && existing.status !== 'submitted') return <Panel>
        <h2>{existing.position}</h2>
        <p><Status value={existing.status} /></p>
        <p>This application has been reviewed and can no longer be changed.</p>
        <ActionLink to={'/applicant/applications/' + existing.id} secondary>View application</ActionLink>
      </Panel>;
      return position ? <ApplyForm key={position.id} position={position} campaign={campaign}
        setup={setup} existing={existing} /> : <Empty>This position is currently unavailable.</Empty>;
    }}</Remote>
  </Page>;
}

function Outcome({ app }) {
  if (app.result) return <Status value={app.result} />;
  return <span className="muted">{app.status === 'rejected' ? 'Ended at CV screening' : 'Not published yet'}</span>;
}

export function InterviewFacts({ interview, status }) {
  if (!interview) return <span className="muted">{status === 'rejected' ? 'No interview' : 'No confirmed interview yet'}</span>;
  return <span>{interview.date} · {interview.start}–{interview.end} · {interview.room}<br />{interview.interviewer}</span>;
}

export function MyApplications() {
  return <Page title="My applications" label="Applicant">
    <Remote paths={[API.applications]}>{({ applications }) => applications.length ? <Panel>
      <div className="table-wrap" tabIndex={0} role="region" aria-label="My applications table">
        <table><caption>Submitted applications</caption><thead><tr>
          <th scope="col">Application</th><th scope="col">CV screening</th>
          <th scope="col">Interview</th><th scope="col">Final result</th>
        </tr></thead><tbody>
          {applications.map((app) => <tr key={app.id}>
            <td><Link to={'/applicant/applications/' + app.id}>{app.id} · {app.position}</Link></td>
            <td><Status value={app.status} /></td><td><InterviewFacts interview={app.interview} status={app.status} /></td>
            <td><Outcome app={app} /></td>
          </tr>)}
        </tbody></table>
      </div>
    </Panel> : <Empty>You have no applications yet. <Link to="/">Browse positions</Link>.</Empty>}</Remote>
  </Page>;
}

export function ApplicationFacts({ app }) {
  return <>
    <dl className="facts">
      <div><dt>Position</dt><dd>{app.position}</dd></div>
      <div><dt>Applicant</dt><dd>{app.name}</dd></div>
      <div><dt>Student ID</dt><dd>{app.studentId}</dd></div>
      <div><dt>Email</dt><dd>{app.email}</dd></div>
      <div><dt>Submitted</dt><dd>{dateLabel(app.submittedAt)}</dd></div>
      <div><dt>Screening</dt><dd><Status value={app.status} /></dd></div>
    </dl>
    <p><strong>Motivation</strong><br />{app.statement}</p>
    <p><strong>Availability</strong><br />{app.slots.map(slot => slot.replace('T', ' ')).join(', ') || 'No availability to display'}</p>
    <CvButton application={app} />
  </>;
}

export function MyApplication() {
  const { id } = useParams();
  const { state } = useLocation();
  return <Page title={'Application ' + id} label="Applicant">
    {state?.message && <p className="state success" role="status">{state.message}</p>}
    <div className="stack">
      <div><ActionLink to="/applicant/applications" secondary>My applications</ActionLink></div>
      <Remote paths={[applicationPath(id)]}>{({ application }) => <Panel>
        <h2>{application.position}</h2>
        <ApplicationFacts app={application} />
        <p><strong>Interview</strong><br /><InterviewFacts interview={application.interview} status={application.status} /></p>
        <p><strong>Final result</strong><br /><Outcome app={application} /></p>
      </Panel>}</Remote>
    </div>
  </Page>;
}

export function Notifications() {
  return <Page title="Notifications" label="Applicant">
    <Remote paths={[API.notifications]}>{({ notifications }) => notifications.length ? <Panel>
      <ul>{notifications.map((item) => <li key={item.id}>
        <Link to={'/applicant/applications/' + item.applicationId}>{item.message} · {item.applicationId}</Link>
      </li>)}</ul>
    </Panel> : <Empty>No notifications yet. Published decisions will appear here.</Empty>}</Remote>
  </Page>;
}
