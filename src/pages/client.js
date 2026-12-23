// The static pages ship as plain HTML. This is all the script they need: the
// header changing color as you scroll, copy buttons, the motion switch and the
// email signup.
import '../home/home.css';
import './pages.css';

const header = document.querySelector('.site-header');
if (header) {
  let last = 0, raf = 0;
  const read = () => {
    raf = 0;
    const y = window.scrollY;
    const under = [...document.querySelectorAll('[data-section-tone]')].find((el) => {
      const r = el.getBoundingClientRect();
      return r.top <= 38 && r.bottom > 38;
    });
    if (under) header.dataset.tone = under.dataset.sectionTone;
    header.classList.toggle('is-solid', y > 24);
    if (Math.abs(y - last) > 6) { header.classList.toggle('is-away', y > last && y > 200); last = y; }
  };
  const on = () => { if (!raf) raf = requestAnimationFrame(read); };
  read();
  window.addEventListener('scroll', on, { passive: true });
  window.addEventListener('resize', on);
}

document.addEventListener('click', async (e) => {
  const copy = e.target.closest('[data-copy]');
  if (copy) {
    const was = copy.textContent;
    try { await navigator.clipboard.writeText(copy.dataset.copy); copy.textContent = 'Copied'; } catch { copy.textContent = 'Select the text to copy it'; }
    window.setTimeout(() => { copy.textContent = was; }, 1800);
  }
  if (e.target.closest('[data-motion-toggle]')) {
    const off = document.documentElement.dataset.motion === 'off';
    try { localStorage.setItem('motion', off ? 'on' : 'off'); } catch { /* private mode */ }
    document.documentElement.dataset.motion = off ? 'on' : 'off';
    motionLabel();
  }
});

function motionLabel() {
  document.querySelectorAll('[data-motion-toggle]').forEach((b) => {
    b.textContent = document.documentElement.dataset.motion === 'off' ? 'Turn on motion' : 'Turn off motion';
  });
}
motionLabel();

const form = document.querySelector('form.signup');
if (form) {
  const input = form.querySelector('input[type=email]');
  const button = form.querySelector('button');
  const note = form.querySelector('[role=status]');
  const say = (t) => { note.textContent = t; };
  const enable = (on) => { input.disabled = !on; button.disabled = !on; if (!on) say('Signups open soon.'); };
  fetch('/api/subscribe', { headers: { Accept: 'application/json' } })
    .then((r) => (r.ok ? r.json() : { enabled: false })).then((d) => enable(d?.enabled === true)).catch(() => enable(false));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    button.disabled = true;
    say('');
    try {
      const r = await fetch('/api/subscribe', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email: data.get('email'), company: data.get('company') }),
      });
      if (r.ok) { form.reset(); say('You’re on the list.'); return; }
      const b = await r.json().catch(() => ({}));
      say(b.error === 'invalid_email' ? 'That address doesn’t look right. Check it and try again.' : 'That didn’t go through. Try again in a minute.');
    } catch { say('That didn’t go through. Try again in a minute.'); }
    button.disabled = false;
  });
}
