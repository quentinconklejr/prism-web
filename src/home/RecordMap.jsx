import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import IllinoisMap from './IllinoisMap';
import { fmtDate, fmtIso, fmtMonth, upcoming } from './data';
import { statusInfo } from '../illinois/rules';
import { slugOf } from '../illinois/slug';
import { openRequest, product } from './offers';
import { RequestLink, reducedMotion } from './shared';

const START = Date.UTC(2026, 0, 1);
const DAY = 86_400_000;
const STATUS_KEYS = ['pause_in_effect', 'pause_proposed', 'rules_adopted', 'other_action'];
const where = (r) => (r.isCounty ? 'county board' : `${r.jurisdiction_type.toLowerCase()} in ${r.county} County`);

export default function RecordMap({ data, place, setPlace, onFind }) {
  const { events, rows, outline, counties, verified, counts } = data;
  const end = Date.parse(`${rows.map((r) => r.last_verified).sort().at(-1)}T00:00:00Z`);
  const days = Math.round((end - START) / DAY);
  const [day, setDay] = useState(days);
  const [playing, setPlaying] = useState(false);
  const mapRef = useRef(null);
  const tween = useRef(null);
  const t = START + day * DAY;
  const count = events.filter((e) => e.t <= t).length;
  const latest = events.filter((e) => e.t <= t).at(-1);
  const picked = place != null ? rows.find((r) => r.id === place) : null;
  const card = picked ?? (day < days ? latest : null);

  useEffect(() => {
    mapRef.current.querySelectorAll('.place').forEach((el) => {
      el.classList.toggle('is-on', Number(el.dataset.t) <= t);
      el.classList.toggle('is-picked', Number(el.dataset.id) === card?.id);
    });
  }, [t, card, events]);

  // Move the camera to a picked place and back.
  useEffect(() => {
    const svg = mapRef.current;
    const view = { x: 0, y: 0, w: 560, h: 900 };
    const el = picked && svg.querySelector(`.place[data-id="${picked.id}"]`);
    if (el) {
      const b = el.getBBox();
      const m = /translate\(([\d.]+) ([\d.]+)\)/.exec(el.getAttribute('transform') ?? '');
      const cx = m ? +m[1] : b.x + b.width / 2;
      const cy = m ? +m[2] : b.y + b.height / 2;
      view.w = 280; view.h = 450; view.x = cx - 140; view.y = Math.min(470, Math.max(-10, cy - 225));
    }
    const v = svg.viewBox.baseVal;
    const now = { x: v.x, y: v.y, w: v.width, h: v.height };
    const set = () => svg.setAttribute('viewBox', `${now.x} ${now.y} ${now.w} ${now.h}`);
    if (reducedMotion()) { Object.assign(now, view); set(); return undefined; }
    const tw = gsap.to(now, { ...view, duration: 1, ease: 'power3.inOut', onUpdate: set });
    return () => tw.kill();
  }, [picked]);

  const play = () => {
    if (playing) { tween.current?.kill(); setPlaying(false); return; }
    setPlace(null);
    const s = { d: day >= days ? 0 : day };
    setPlaying(true);
    tween.current = gsap.to(s, {
      d: days, duration: 9 * (1 - s.d / days), ease: 'none',
      onUpdate: () => setDay(Math.round(s.d)), onComplete: () => setPlaying(false),
    });
  };
  useEffect(() => () => tween.current?.kill(), []);

  const pick = (e) => {
    const el = e.target.closest?.('.place.is-on');
    setPlace(el ? Number(el.dataset.id) : null);
  };

  const next = useMemo(() => upcoming(rows).slice(0, 4), [rows]);

  return (
    <section className="state" id="map" data-section-tone="slate" aria-labelledby="state-title">
      <div className="wrap state-grid">
        <div className={`state-map${picked ? ' is-near' : ''}`} onClick={pick} role="presentation">
          <IllinoisMap ref={mapRef} id="state" outline={outline} counties={counties} rows={events}
            label="Map of Illinois counties, cities and villages that have acted on data centers. The same list is in the tracker." />
        </div>

        <div className="state-side">
          <h2 id="state-title">{rows.length} Illinois places have already acted.</h2>
          <p className="lead">
            {counts.pause_in_effect} have a pause in effect and {counts.rules_adopted} have written rules.
            Know which before your client picks a site.
          </p>

          <button type="button" className="find-big" onClick={onFind}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6" /><path d="M13 13l5 5" strokeLinecap="round" /></svg>
            Search a town or county
          </button>

          <div className="scrub">
            <button type="button" className="play" onClick={play} aria-label={playing ? 'Pause the year' : 'Play the year'}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">{playing ? <path d="M3 2h4v12H3zM9 2h4v12H9z" /> : <path d="M3 1.5l11 6.5-11 6.5z" />}</svg>
            </button>
            <div className="scrub-track">
              <input
                type="range" min="0" max={days} value={day} style={{ '--p': `${(day / days) * 100}%` }}
                aria-label="Date" aria-valuetext={`${fmtMonth(t)}, ${count} places`}
                onChange={(e) => { tween.current?.kill(); setPlaying(false); setPlace(null); setDay(Number(e.target.value)); }}
              />
              <p><span>{fmtDate(t)}</span><span>{count} of {events.length} places</span></p>
            </div>
          </div>

          <div className="place-card" aria-live={playing ? 'off' : 'polite'}>
            {card ? (
              <div key={card.id} className="swap">
                <h3>{card.jurisdiction}</h3>
                <p className={`status st-${card.status}`}>{statusInfo(card.status).label}, {where(card)}</p>
                <p>{card.action}.{card.ends_or_next_step && card.ends_or_next_step !== 'In effect' ? ` Next: ${card.ends_or_next_step}.` : ''}</p>
                <p className="place-links">
                  <a href={`/illinois/${slugOf(card.jurisdiction)}`}>Full entry</a>
                  {card.sources[0] && <a href={card.sources[0].url} target="_blank" rel="noreferrer">Source: {card.sources[0].label}</a>}
                  {picked && <button type="button" onClick={() => setPlace(null)}>Back to the whole state</button>}
                </p>
              </div>
            ) : (
              <ul className="legend">
                {STATUS_KEYS.map((k) => <li key={k} className={`status st-${k}`}>{statusInfo(k).label}<span>{counts[k]}</span></li>)}
              </ul>
            )}
          </div>
          <p className="fine">Press a shape on the map to read it. Every entry checked since {fmtIso(verified)}. <a href="/illinois">Open the full tracker</a></p>
        </div>
      </div>

      <div className="wrap next">
        <h3>What changes next</h3>
        <ol>
          {next.map((n) => (
            <li key={n.id}>
              <button type="button" onClick={() => { setPlace(n.id); setDay(days); document.getElementById('map').scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' }); }}>
                <span className="next-when">{n.exact ? fmtDate(n.t) : n.text}</span>
                <span className="next-place">{n.place}</span>
                <span className="next-what">{n.status === 'pause_in_effect' ? 'Pause set to end' : 'Next step due'}</span>
              </button>
            </li>
          ))}
          <li className="next-pitch">
            <p>Rules Watch writes to you before each of these.</p>
            {product('rules-watch').stripe
              ? <a className="btn btn-primary btn-sm" href={product('rules-watch').stripe}>Start Rules Watch</a>
              : <RequestLink topic="Rules Watch" className="btn btn-primary btn-sm">Start Rules Watch</RequestLink>}
          </li>
        </ol>
      </div>
    </section>
  );
}

export const askAbout = (name) => openRequest('Check a place', `Please check ${name} for data center rules or a pause.`);
