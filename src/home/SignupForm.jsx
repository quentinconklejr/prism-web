import { useEffect, useState } from 'react';

// Same endpoint and behavior as the tracker's form: /api/subscribe adds the
// address to Kit, and the form stays off ("Signups open soon") until Kit is
// configured for this deployment.
const ENDPOINT = '/api/subscribe';
const ERRORS = {
  invalid_email: "That address doesn't look right. Check it and try again.",
  default: "That didn't go through. Try again in a minute.",
};

export default function SignupForm() {
  const [enabled, setEnabled] = useState(null);
  const [state, setState] = useState('idle');
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    fetch(ENDPOINT, { headers: { Accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : { enabled: false }))
      .then((d) => { if (live) setEnabled(d?.enabled === true); })
      .catch(() => { if (live) setEnabled(false); });
    return () => { live = false; };
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (!enabled || state === 'sending') return;
    const form = new FormData(e.currentTarget);
    setState('sending');
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email: form.get('email'), company: form.get('company') }),
      });
      if (res.ok) { setState('done'); return; }
      const body = await res.json().catch(() => ({}));
      if (body.error === 'not_configured') setEnabled(false);
      setError(ERRORS[body.error] ?? ERRORS.default);
      setState('error');
    } catch {
      setError(ERRORS.default);
      setState('error');
    }
  };

  if (state === 'done') {
    return <p className="signup-done" role="status">You're on the list.</p>;
  }

  const off = enabled !== true;
  return (
    <form className="signup" onSubmit={submit} noValidate>
      <label htmlFor="brief-email">Email</label>
      <div className="signup-row">
        <input id="brief-email" name="email" type="email" autoComplete="email" required placeholder="you@company.com" disabled={off} />
        <input name="company" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
        <button type="submit" className="btn btn-primary" disabled={off || state === 'sending'}>
          {state === 'sending' ? 'Signing up' : 'Sign up'}
        </button>
      </div>
      {enabled === false && <p className="signup-note">Signups open soon.</p>}
      {state === 'error' && <p className="signup-error" role="alert">{error}</p>}
    </form>
  );
}
