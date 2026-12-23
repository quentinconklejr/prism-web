import { useEffect, useMemo, useRef, useState } from 'react';
import { DEALS } from '../deals/record';
import { askAbout } from './RecordMap';
import { statusInfo } from '../illinois/rules';

// Search over every tracked place and every deal shown. Opens with / or Ctrl K.
export default function Finder({ open, setOpen, data, onPlace, onDeal }) {
  const ref = useRef(null);
  const [q, setQ] = useState('');
  const [at, setAt] = useState(0);

  useEffect(() => {
    const onKey = (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || document.querySelector('dialog[open]');
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) { e.preventDefault(); setOpen(true); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setOpen]);

  useEffect(() => {
    const d = ref.current;
    if (open && !d.open) { d.showModal(); setQ(''); setAt(0); }
    if (!open && d.open) d.close();
  }, [open]);

  const all = useMemo(() => [
    ...DEALS.map((d) => ({ id: `d-${d.slug}`, name: d.name, sub: `Agreement, ${d.town}`, hay: `${d.name} ${d.who} ${d.town}`, run: () => (d.key ? onDeal(d.key) : window.location.assign(`/deals/${d.slug}`)) })),
    ...(data?.rows ?? []).map((r) => ({
      id: `p-${r.id}`, name: r.jurisdiction, st: r.status, first: !r.isCounty,
      sub: `${statusInfo(r.status).label}${r.isCounty ? '' : `, ${r.county} County`}`,
      hay: `${r.jurisdiction} ${r.county} county`, run: () => onPlace(r.id),
    })),
  ], [data, onDeal, onPlace]);

  const s = q.trim().toLowerCase();
  const hits = (s ? all.filter((x) => x.hay.toLowerCase().includes(s))
    .sort((a, b) => b.name.toLowerCase().startsWith(s) - a.name.toLowerCase().startsWith(s)) : all).slice(0, 7);
  const choose = (x) => { setOpen(false); x.run(); };
  const ask = () => { setOpen(false); askAbout(q.trim()); document.getElementById('request')?.scrollIntoView(); };

  const onKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setAt((n) => Math.min(n + 1, hits.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setAt((n) => Math.max(n - 1, 0)); }
    if (e.key === 'Enter') { e.preventDefault(); if (hits[at]) choose(hits[at]); else if (s) ask(); }
  };

  return (
    <dialog ref={ref} className="finder" aria-label="Find a town, county or deal" data-lenis-prevent
      onClose={() => setOpen(false)} onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}>
      <div className="finder-in">
        <label htmlFor="finder-q" className="sr-only">Town, county or deal</label>
        <input
          id="finder-q" value={q} onChange={(e) => { setQ(e.target.value); setAt(0); }} onKeyDown={onKey}
          placeholder="Rockford, Kane County, Project Cardinal" autoComplete="off" spellCheck="false"
          role="combobox" aria-expanded="true" aria-controls="finder-list" aria-activedescendant={hits[at] ? hits[at].id : undefined}
        />
        <ul id="finder-list" role="listbox" aria-label="Results">
          {hits.map((x, i) => (
            <li key={x.id} id={x.id} role="option" aria-selected={i === at} onMouseEnter={() => setAt(i)} onClick={() => choose(x)}>
              <strong>{x.name}</strong><span className={x.st ? `status st-${x.st}` : undefined}>{x.sub}</span>
            </li>
          ))}
        </ul>
        {s && !hits.length && (
          <p className="finder-none">
            We have no entry for {q.trim()}. There may still be a rule we haven’t found.{' '}
            <button type="button" onClick={ask}>Ask us to check it</button>
          </p>
        )}
      </div>
    </dialog>
  );
}
