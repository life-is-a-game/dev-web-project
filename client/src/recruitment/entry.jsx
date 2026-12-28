import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { API, useSession } from './api';
import { ActionLink, dateLabel, Empty, Feedback, Field, Form, Page, Panel, Remote, Status, useAction, validEmail } from './ui';

export const homes = { executive: '/executive', applicant: '/applicant', interviewer: '/interviewer' };
export const roleNames = { executive: 'Executive', applicant: 'Applicant', interviewer: 'Interviewer' };

// What an applicant can do for a position: apply once, update until the review, then only follow the outcome.
function PositionAction({ position, own }) {
  if (!own) return <ActionLink to={'/apply/' + position.id}>Apply</ActionLink>;
  if (own.status === 'submitted') return <ActionLink to={'/apply/' + position.id}>Update CV</ActionLink>;
  return <div className="actions"><Status value={own.status} /><Link to={'/applicant/applications/' + own.id}>View application</Link></div>;
}

export function CampaignInfo({ campaign, status, applications = [], preview = false }) {
  const upcoming = status === 'upcoming';
  return <>
    <Panel className="campaign-overview">
      <div className="actions"><p className="page-label">{campaign.club}</p>
        {!preview && <Status value={upcoming ? 'Opening soon' : 'Applications open'} />}
      </div>
      {preview && <h2>{campaign.name || 'Untitled campaign'}</h2>}
      <p>{campaign.description || 'No description.'}</p>
      <dl className="facts">
        <div><dt>Opens</dt><dd>{dateLabel(campaign.opensAt) || '—'}</dd></div>
        <div><dt>Closes</dt><dd>{dateLabel(campaign.closesAt) || '—'}</dd></div>
      </dl>
      {upcoming && <p className="state">Applications open on {dateLabel(campaign.opensAt)}.</p>}
      <h2>Application instructions</h2><p>{campaign.instructions || 'No instructions.'}</p>
    </Panel>
    <h2>Open positions</h2>
    {!campaign.positions.length && <Empty>No positions are available.</Empty>}
    <div className="cards">
      {campaign.departments.map((department) => {
        const positions = campaign.positions.filter((position) => position.departmentId === department.id);
        return <section className="panel" key={department.id}>
          <h3>{department.name || 'Unnamed department'}</h3>
          {!positions.length && <p className="muted">No positions in this department.</p>}
          {positions.map((position) => <div className="position" key={position.id}>
            <h4>{position.title || 'Untitled position'}</h4>
            <p className="muted">{position.quota ?? '—'} openings</p>
            <p>{position.description}</p>
            <p><strong>Requirements</strong><br />{position.requirements || '—'}</p>
            {!preview && !upcoming && <PositionAction position={position}
              own={applications.find((app) => app.positionId === position.id)} />}
          </div>)}
        </section>;
      })}
    </div>
  </>;
}

// Shown in place of a closed campaign: its details no longer apply to anyone.
export function WaitForCampaign() {
  const { user } = useSession();
  return <Panel>
    <h2>Please wait for the next campaign</h2>
    <p role="status">Applications are closed. The next recruitment campaign will appear here once it is published.</p>
    {user?.role === 'applicant' && <div className="actions">
      <ActionLink to="/applicant/applications" secondary>My applications</ActionLink>
    </div>}
  </Panel>;
}

export function PublicCampaign() {
  const { user } = useSession();
  const paths = user?.role === 'applicant' ? [API.campaign, API.applications] : [API.campaign];
  return <Remote paths={paths} fallbackTitle="Club recruitment">{({ campaign, status }, own) => status === 'closed' ? <>
    <Page title="No open campaign" label="Club recruitment" />
    <WaitForCampaign />
  </> : <>
    <Page title={campaign.name} label="Club recruitment" />
    <CampaignInfo campaign={campaign} status={status} applications={own?.applications} />
  </>}</Remote>;
}

export function Login() {
  const { user, notice, signIn } = useSession();
  const location = useLocation();
  const navigate = useNavigate();
  const action = useAction();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const returnTo = location.state?.returnTo;
  if (user) return <Navigate to={returnTo || homes[user.role]} replace />;
  function submit(event) {
    event.preventDefault();
    const fields = {};
    if (!validEmail(email.trim())) fields.email = 'Enter a valid email.';
    if (!password) fields.password = 'Enter your password.';
    else if (password.length > 128) fields.password = 'Use at most 128 characters.';
    if (Object.keys(fields).length) return action.invalid(fields);
    action.run(async () => {
      const signedIn = await signIn({ email: email.trim(), password });
      navigate(returnTo || homes[signedIn.role], { replace: true });
    });
  }
  return <Page title="Sign in to ClubFlow" label="Account">
    <Panel className="login-panel">
      {notice && <p className="state" role="status">{notice}</p>}
      <Form action={action} onSubmit={submit}>
        <Field label="Email" type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} name="email" />
        <Field label="Password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} name="password" />
        <Feedback action={action} />
        <button type="submit" disabled={action.pending}>{action.pending ? 'Signing in…' : 'Sign in'}</button>
      </Form>
    </Panel>
  </Page>;
}

export const roleLinks = {
  executive: [
    ['/executive/campaign', 'Campaign setup', 'Edit, preview and publish the recruitment campaign.'],
    ['/executive/setup', 'Interview setup', 'Set availability, interviewer coverage and rooms.'],
    ['/executive/review', 'Application review', 'Screen submissions and manage the shortlist.'],
    ['/executive/schedule', 'Interview scheduling', 'Generate, edit and confirm the interview draft.'],
    ['/executive/results', 'Final results', 'Review interview assessments and publish decisions.'],
  ],
  applicant: [
    ['/', 'Public campaign', 'Browse the campaign and apply for a position.'],
    ['/applicant/applications', 'My applications', 'Track screening outcomes, interviews and results.'],
    ['/applicant/notifications', 'Notifications', 'Read updates on published decisions.'],
  ],
  interviewer: [
    ['/interviewer/interviews', 'Assigned interviews', 'Open your schedule, CVs and assessments.'],
  ],
};

export function Home({ role }) {
  const { user } = useSession();
  return <Page title={roleNames[role] + ' home'} label={user.name}>
    <div className="home-cards">
      {roleLinks[role].map(([path, title, description]) => <section className="panel" key={path}>
        <h2><Link to={path}>{title}</Link></h2><p>{description}</p>
      </section>)}
    </div>
  </Page>;
}
