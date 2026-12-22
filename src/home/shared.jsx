import { openRequest } from './offers';

export const reducedMotion = () =>
  typeof document !== 'undefined' && document.documentElement.dataset.motion === 'off';

// index.html sets data-motion from the system setting or an earlier choice.
export function setMotion(on) {
  try { localStorage.setItem('motion', on ? 'on' : 'off'); } catch { /* private mode: applies to this visit only */ }
  const u = new URL(window.location.href);
  u.searchParams.set('motion', on ? 'on' : 'off');
  u.hash = '';
  window.location.replace(u);
}

// Run a state change inside a view transition when the browser has them.
export function transition(update) {
  if (!document.startViewTransition || reducedMotion()) { update(); return; }
  document.startViewTransition(update);
}

// Opens the request form (#request) with a topic picked.
export function RequestLink({ topic, need, className, children }) {
  return (
    <a href="#request" className={className} onClick={() => openRequest(topic, need)}>{children}</a>
  );
}
