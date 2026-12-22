import { openRequest } from './offers';

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
