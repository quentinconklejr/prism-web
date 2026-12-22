import { useEffect, useRef, useState } from 'react';

export function Mark({ size = 24 }) {
  return (
    <svg width={size} height={size * 0.7} viewBox="0 0 38 26" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
        <polygon points="2,2 2,24 20,13" />
        <path d="M20 13L37 4M20 13L37 10M20 13L37 16M20 13L37 22" />
      </g>
    </svg>
  );
}

// The header takes its color from whichever section is under it. Sections say
// what they are with data-tone: dark, slate or light. It slides away while
// someone scrolls down and comes back when they scroll up.
export default function SiteHeader({ home = false, onFind, onSample, tone: fixedTone }) {
  const [tone, setTone] = useState(fixedTone ?? 'dark');
  const [solid, setSolid] = useState(false);
  const [away, setAway] = useState(false);
  const last = useRef(0);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const y = window.scrollY;
      if (!fixedTone) {
        const under = [...document.querySelectorAll('[data-section-tone]')].find((el) => {
          const r = el.getBoundingClientRect();
          return r.top <= 38 && r.bottom > 38;
        });
        if (under) setTone(under.dataset.sectionTone);
      }
      const scene = document.querySelector('[data-scene]')?.getBoundingClientRect();
      const inScene = scene && scene.bottom > window.innerHeight * 0.9;
      setSolid(y > 24 && (!inScene || document.querySelector('[data-scene]').dataset.sectionTone === 'slate'));
      if (Math.abs(y - last.current) > 6) {
        setAway(y > last.current && y > 200 && !inScene);
        last.current = y;
      }
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, [fixedTone]);

  const h = home ? '' : '/';
  return (
    <header className={`site-header${solid ? ' is-solid' : ''}${away ? ' is-away' : ''}`} data-tone={tone}>
      <div className="header-row">
        <a href="/" className="wordmark" aria-label="PRISM Siting home"><Mark /><span>PRISM Siting</span></a>
        <nav aria-label="Main">
          <a href={`${h}#compare`}>Compare deals</a>
          <a href="/illinois" aria-current={home ? undefined : 'page'}>Illinois tracker</a>
          <a href={`${h}#offers`}>Services</a>
          <a href={`${h}#about`}>About</a>
        </nav>
        {onFind && (
          <button type="button" className="find-btn" onClick={onFind}>
            Find a town <kbd aria-hidden="true">/</kbd>
          </button>
        )}
        <a className="btn btn-primary btn-sm" href={`${h}#request`} onClick={onSample}>Get the sample</a>
        <button type="button" className="menu-btn" popoverTarget="site-menu">Menu</button>
      </div>
      <div id="site-menu" popover="auto" className="site-menu" data-lenis-prevent>
        <button type="button" className="menu-btn" popoverTarget="site-menu" popoverTargetAction="hide">Close</button>
        <nav aria-label="Menu" onClick={(e) => { if (e.target.closest('a')) document.getElementById('site-menu').hidePopover(); }}>
          <a href={`${h}#compare`}>Compare deals</a>
          <a href="/illinois">Illinois tracker</a>
          <a href={`${h}#offers`}>Services</a>
          <a href={`${h}#about`}>About</a>
          <a href={`${h}#request`} onClick={onSample}>Get the sample</a>
        </nav>
      </div>
    </header>
  );
}
