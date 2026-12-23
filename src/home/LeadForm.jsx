import { useEffect, useRef, useState } from 'react';
import { EMAIL, mailto, REQUEST_EVENT, TOPICS } from './offers';

// Name, email, company and "what do you need", sent to /api/lead. If sending
// isn't switched on for this deployment, or it fails, the same request opens as
// a prefilled email: email is the fallback, never the first step.
const ENDPOINT = '/api/lead';
const ERRORS = {
  invalid_email: "That email address doesn't look right. Check it and try again.",
  missing_name: 'Add your name.',
  missing_need: 'Tell us what you need.',
};

function useLeadEndpoint() {
  const [enabled, setEnabled] = useState(null);
  useEffect(() => {
    let live = true;
    fetch(ENDPOINT, { headers: { Accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : { enabled: false }))
      .then((d) => { if (live) setEnabled(d?.enabled === true); })
      .catch(() => { if (live) setEnabled(false); });
    return () => { live = false; };
  }, []);
  return [enabled, setEnabled];
}

const asEmail = (f) => mailto(
  `${f.topic}: ${f.name}${f.company ? ` (${f.company})` : ''}`,
  `${f.need}\n\n${f.name}${f.company ? `\n${f.company}` : ''}\n${f.email}`,
);

export default function LeadForm({
  id,
  topics = TOPICS,
  defaultTopic = TOPICS[0],
  listen = false,
  companyLabel = 'Company',
  companyRequired = false,
  needLabel = 'Tell us about the job',
  needPlaceholder = 'The town, the project, the deadline, or the term you need to find.',
  submitLabel = 'Send request',
  doneText = "Got it. You'll hear back from Quentin by email.",
}) {
  const [enabled, setEnabled] = useLeadEndpoint();
  const [topic, setTopic] = useState(defaultTopic);
  const [need, setNeed] = useState('');
  const [state, setState] = useState('idle');
  const [error, setError] = useState('');
  const [fallback, setFallback] = useState(null);
  const nameRef = useRef(null);

  // Buttons elsewhere on the page ("Book a call", "Request a memo") pick the
  // topic here and move focus into the form.
  useEffect(() => {
    if (!listen) return undefined;
    const onRequest = (e) => {
      const { topic: t, need: n } = e.detail ?? {};
      if (t && topics.includes(t)) setTopic(t);
      if (n) setNeed((cur) => cur || n);
      setState((s) => (s === 'done' ? 'idle' : s));
      window.setTimeout(() => nameRef.current?.focus({ preventScroll: true }), 350);
    };
    window.addEventListener(REQUEST_EVENT, onRequest);
    return () => window.removeEventListener(REQUEST_EVENT, onRequest);
  }, [listen, topics]);

  // Deal and place pages link here as /?topic=...&need=...#request.
  useEffect(() => {
    if (!listen) return;
    const q = new URLSearchParams(window.location.search);
    if (topics.includes(q.get('topic'))) setTopic(q.get('topic'));
    if (q.get('need')) setNeed((cur) => cur || q.get('need').slice(0, 400));
  }, [listen, topics]);

  const openEmail = (fields) => {
    const href = asEmail(fields);
    setFallback(href);
    setState('mailto');
    window.location.href = href;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (state === 'sending') return;
    const form = new FormData(e.currentTarget);
    const fields = {
      name: String(form.get('name') ?? '').trim(),
      email: String(form.get('email') ?? '').trim(),
      company: String(form.get('company') ?? '').trim(),
      topic,
      need: need.trim(),
      website: String(form.get('website') ?? ''),
    };
    if (!fields.name) { setError(ERRORS.missing_name); setState('error'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) { setError(ERRORS.invalid_email); setState('error'); return; }
    if (companyRequired && !fields.company) { setError(`Add your ${companyLabel.toLowerCase()}.`); setState('error'); return; }
    if (!fields.need) { setError(ERRORS.missing_need); setState('error'); return; }

    if (enabled === false) { openEmail(fields); return; }

    setState('sending');
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(fields),
      });
      if (res.ok) { setState('done'); return; }
      const body = await res.json().catch(() => ({}));
      if (ERRORS[body.error]) { setError(ERRORS[body.error]); setState('error'); return; }
      if (body.error === 'not_configured') setEnabled(false);
      openEmail(fields);
    } catch {
      openEmail(fields);
    }
  };

  if (state === 'done') {
    return <p className="lead-done" role="status">{doneText}</p>;
  }

  const f = (name) => `${id}-${name}`;
  return (
    <form className="lead-form" onSubmit={submit} noValidate aria-describedby={f('note')}>
      {topics.length > 1 && (
        <fieldset className="topics">
          <legend>What do you need?</legend>
          {topics.map((t) => (
            <label key={t}>
              <input type="radio" name="topic" value={t} checked={topic === t} onChange={() => setTopic(t)} />
              <span>{t}</span>
            </label>
          ))}
        </fieldset>
      )}
      <div className="field-row">
        <div className="field">
          <label htmlFor={f('name')}>Name</label>
          <input ref={nameRef} id={f('name')} name="name" autoComplete="name" required />
        </div>
        <div className="field">
          <label htmlFor={f('email')}>Work email</label>
          <input id={f('email')} name="email" type="email" autoComplete="email" required />
        </div>
      </div>
      <div>
        <div className="field">
          <label htmlFor={f('company')}>{companyLabel}{companyRequired ? '' : <span className="opt"> (optional)</span>}</label>
          <input id={f('company')} name="company" autoComplete="organization" required={companyRequired} />
        </div>
      </div>
      <div className="field">
        <label htmlFor={f('need')}>{needLabel}</label>
        <textarea
          id={f('need')} rows={4} required placeholder={needPlaceholder}
          value={need} onChange={(e) => setNeed(e.target.value)}
        />
      </div>
      <input name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
      <div className="lead-actions">
        <button type="submit" className="btn btn-primary" disabled={state === 'sending'}>
          {state === 'sending' ? 'Sending' : submitLabel}
        </button>
        <p className="lead-note" id={f('note')}>
          Or write to <a href={mailto(topic)}>{EMAIL}</a>.
        </p>
      </div>
      {state === 'error' && <p className="lead-error" role="alert">{error}</p>}
      {state === 'mailto' && (
        <p className="lead-error" role="status">
          Your email app should open with this request filled in. If it didn&rsquo;t,{' '}
          <a href={fallback}>open it here</a> or write to {EMAIL}.
        </p>
      )}
    </form>
  );
}
