import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import IllinoisMap from './IllinoisMap';
import SignupForm from './SignupForm';
import { bucketOf, fmtDate, fmtIso, fmtMonth, loadHomeData, upcoming } from './data';
import { STATUSES, statusInfo } from '../illinois/rules';

gsap.registerPlugin(ScrollTrigger, SplitText);

const EMAIL = 'quentin@prismsiting.com';
// TODO(Quentin): swap these for the Cal.com link and Stripe payment links.
const mailto = (subject) => `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}`;
const BOOK_CALL = mailto('Call about PRISM Siting');

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const STORY_START = Date.UTC(2026, 0, 1);
const KEY_PLACES = ['Godfrey', 'Aurora', 'Logan County', 'Chicago', 'Lake County'];

const firstSentence = (s, max = 150) => {
  const t = String(s ?? '').trim();
  const cut = t.search(/\.\s/);
  const one = cut > 0 ? t.slice(0, cut + 1) : t;
  return one.length > max ? `${one.slice(0, max).replace(/\s+\S*$/, '')}.` : one;
};

export default function HomePage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadHomeData().then(setData).catch((e) => setError(String(e.message ?? e)));
  }, []);

  // Smooth scroll, synced to ScrollTrigger. Off when the visitor asks for less motion.
  useEffect(() => {
    if (reducedMotion()) return undefined;
    const lenis = new Lenis({ lerp: 0.12 });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(tick); lenis.destroy(); };
  }, []);

  return (
    <div className="home">
      <a href="#main" className="skip">Skip to content</a>
      <Header />
      <main id="main">
        {error && <p className="wrap load-error">Couldn't load the Illinois data. {error}</p>}
        {data && (
          <>
            <Hero data={data} />
            <Story data={data} />
            <WhatsNext rows={data.rows} />
            <WhoFor />
            <Offers rows={data.rows} />
            <Method />
            <About />
            <Brief />
          </>
        )}
      </main>
      <Footer verified={data?.verified} />
    </div>
  );
}

function Mark() {
  return (
    <svg width="22" height="16" viewBox="0 0 38 26" fill="none" aria-hidden="true">
      <polygon points="2,2 2,24 20,13" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <line x1="20" y1="13" x2="37" y2="4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="20" y1="13" x2="37" y2="10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity=".75" />
      <line x1="20" y1="13" x2="37" y2="16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity=".5" />
      <line x1="20" y1="13" x2="37" y2="22" stroke="var(--amber)" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function Header() {
  return (
    <header className="site-header">
      <div className="wrap header-row">
        <a href="/preview/" className="wordmark" aria-label="PRISM Siting home">
          <Mark />
          <span>PRISM Siting</span>
        </a>
        <nav aria-label="Main">
          <a href="/illinois">Tracker</a>
          <a href="#offers">Services</a>
          <a href="#brief">Weekly updates</a>
          <a href="#about">About</a>
        </nav>
        <a className="btn btn-primary btn-sm" href={BOOK_CALL}>Book a call</a>
      </div>
    </header>
  );
}

/* ---------- Hero ---------- */

function Hero({ data }) {
  const root = useRef(null);
  const { counts, verified, rows, outline, counties } = data;

  const stats = [
    { n: counts.pause_in_effect ?? 0, label: 'pauses in effect' },
    { n: counts.rules_adopted ?? 0, label: 'places with rules adopted' },
    { n: counts.pause_proposed ?? 0, label: 'pauses proposed' },
  ];

  useLayoutEffect(() => {
    if (reducedMotion()) return undefined;
    const ctx = gsap.context(() => {
      const split = SplitText.create('.hero h1', { type: 'lines', mask: 'lines' });
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.from(split.lines, { yPercent: 105, duration: 0.9, stagger: 0.08 })
        .from('.hero .lead, .hero .actions', { y: 16, opacity: 0, duration: 0.7, stagger: 0.08 }, '-=0.6')
        .fromTo('.hero .il-outline', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut' }, 0.1)
        .from('.hero .il-grid', { opacity: 0, duration: 1.2 }, 0.5)
        .from('.hero .place', { opacity: 0, duration: 0.5, stagger: 0.025 }, 1.0);
      root.current.querySelectorAll('[data-count]').forEach((el) => {
        const end = Number(el.dataset.count);
        const o = { v: 0 };
        tl.to(o, { v: end, duration: 1.2, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(o.v); } }, 0.6);
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section className="hero wrap" ref={root} aria-labelledby="hero-title">
      <div className="hero-text">
        <h1 id="hero-title">Every Illinois data center rule, checked at the source.</h1>
        <p className="lead">
          PRISM Siting tracks the Illinois counties, cities and villages that have paused data centers
          or written rules for them. We turn that record into answers for consulting firms, investors,
          land use attorneys and site selectors.
        </p>
        <div className="actions">
          <a className="btn btn-primary" href="/illinois">See the tracker</a>
          <a className="btn btn-secondary" href={BOOK_CALL}>Book a call</a>
        </div>
        <PlaceLookup rows={rows} />
        <dl className="stats">
          {stats.map((s) => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd className="num" data-count={s.n}>{s.n}</dd>
            </div>
          ))}
          <div>
            <dt>every entry checked since</dt>
            <dd className="num num-date">{fmtIso(verified)}</dd>
          </div>
        </dl>
      </div>
      <figure className="hero-map">
        <IllinoisMap
          id="hero"
          outline={outline}
          counties={counties}
          rows={rows}
          label={`Map of Illinois: ${counts.pause_in_effect} pauses in effect, ${counts.rules_adopted} places with rules adopted, ${counts.pause_proposed} pauses proposed.`}
        />
        <Legend />
      </figure>
    </section>
  );
}

function Legend() {
  return (
    <figcaption className="legend">
      {Object.entries(STATUSES).map(([key, s]) => (
        <span key={key} className={`legend-item st-${key}`}>
          <i aria-hidden="true" />{s.label}
        </span>
      ))}
      <span className="legend-item legend-city"><i aria-hidden="true" />Dot: a city, village or town</span>
    </figcaption>
  );
}

/* ---------- Place lookup ---------- */

function PlaceLookup({ rows }) {
  const [q, setQ] = useState('');
  const query = q.trim().toLowerCase();
  const hits = query.length < 2 ? [] : rows
    .filter((r) => r.jurisdiction.toLowerCase().includes(query)
      || `${r.county} county`.toLowerCase().includes(query))
    .slice(0, 4);

  return (
    <div className="lookup">
      <label htmlFor="lookup-input">Look up a town or county</label>
      <input
        id="lookup-input" type="search" autoComplete="off" spellCheck="false"
        placeholder="Try Rockford or Kane County"
        value={q} onChange={(e) => setQ(e.target.value)}
      />
      <div className="lookup-results" aria-live="polite">
        {query.length >= 2 && (hits.length ? (
          <ul>
            {hits.map((r) => {
              const src = r.sources?.[0];
              const where = r.jurisdiction_type === 'County' ? 'County' : `${r.jurisdiction_type}, ${r.county} County`;
              const next = r.ends_or_next_step && r.ends_or_next_step !== 'In effect' ? ` Next: ${r.ends_or_next_step}.` : '';
              return (
                <li key={r.id} className={`lookup-hit st-${r.status}`}>
                  <p className="lookup-head">
                    <strong>{r.jurisdiction}</strong>
                    <span className="lookup-status">{statusInfo(r.status).label}</span>
                  </p>
                  <p className="lookup-meta">{where}. {r.action}. Since {r.since}.{next}</p>
                  {src && <a className="lookup-source" href={src.url} target="_blank" rel="noreferrer">Source: {src.label}</a>}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="lookup-none">
            {q.trim()} isn&rsquo;t in the tracker yet. That means we haven&rsquo;t found an action there,
            not that there isn&rsquo;t one. <a href={mailto(`Check a place: ${q.trim()}`)}>Ask us to check it</a>.
          </p>
        ))}
      </div>
    </div>
  );
}

/* ---------- The year Illinois hit pause ---------- */

function Story({ data }) {
  const { events, outline, counties, verified } = data;
  const root = useRef(null);
  const mapRef = useRef(null);
  const end = Math.max(events.at(-1)?.t ?? 0, verified ? Date.parse(`${verified}T00:00:00Z`) : 0) || Date.now();

  const moments = useMemo(() => {
    const picked = KEY_PLACES.map((p) => events.find((e) => e.jurisdiction === p)).filter(Boolean);
    const last = events.at(-1);
    if (last && !picked.includes(last)) picked.push(last);
    return picked.sort((a, b) => a.t - b.t);
  }, [events]);

  useLayoutEffect(() => {
    const places = [...mapRef.current.querySelectorAll('.place')];
    const momentEls = [...root.current.querySelectorAll('.moment')];
    const dateEl = root.current.querySelector('.story-date');
    const countEl = root.current.querySelector('.story-count .num');
    const labelEl = root.current.querySelector('.story-count .label');

    const show = (t) => {
      let n = 0;
      places.forEach((el) => {
        const on = Number(el.dataset.t) <= t;
        if (on) n += 1;
        el.classList.toggle('is-on', on);
      });
      countEl.textContent = n;
      labelEl.textContent = n === 1 ? 'place has acted' : 'places have acted';
      dateEl.textContent = fmtMonth(Math.min(t, end));
      let current = -1;
      moments.forEach((m, i) => { if (m.t <= t) current = i; });
      momentEls.forEach((el, i) => el.classList.toggle('is-current', i === current));
    };

    if (reducedMotion()) {
      root.current.classList.add('is-static');
      show(end);
      return undefined;
    }

    show(STORY_START - 1);
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: root.current.querySelector('.story-pin'),
        start: 'top top',
        end: '+=280%',
        pin: true,
        scrub: 0.4,
        onUpdate: (self) => show(STORY_START + self.progress * (end - STORY_START)),
      });
    }, root);
    return () => ctx.revert();
  }, [moments, end]);

  return (
    <section className="story" ref={root} aria-labelledby="story-title">
      <div className="story-pin">
        <div className="wrap story-grid">
          <div className="story-map">
            <IllinoisMap
              ref={mapRef}
              id="story"
              outline={outline}
              counties={counties}
              rows={events}
              label="Map of Illinois showing where places paused data centers or wrote rules during 2026."
            />
          </div>
          <div className="story-side">
            <h2 id="story-title">The year Illinois hit pause</h2>
            <p className="sub">Scroll through 2026. Each place lights up on the date it acted.</p>
            <div className="story-readout" aria-hidden="true">
              <span className="story-date num">Jan 2026</span>
              <span className="story-count"><span className="num">0</span> <span className="label">places have acted</span></span>
            </div>
            <ol className="moments">
              {moments.map((m) => (
                <li key={m.id} className={`moment st-${m.status}`}>
                  <span className="moment-date num">{m.sinceExact ? fmtDate(m.t) : fmtMonth(m.t)}</span>
                  <span className="moment-place">{m.jurisdiction}<em>{statusInfo(m.status).label}</em></span>
                  <span className="moment-text">{firstSentence(m.action)}</span>
                  {m.sources[0] && (
                    <a className="moment-source" href={m.sources[0].url} target="_blank" rel="noreferrer">
                      Source: {m.sources[0].label}
                    </a>
                  )}
                </li>
              ))}
            </ol>
            <a className="btn btn-secondary" href="/illinois">See every Illinois rule</a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- What changes next ---------- */

const FREE_ITEMS = 5;

function WhatsNext({ rows }) {
  const items = useMemo(() => upcoming(rows), [rows]);
  const shown = items.slice(0, FREE_ITEMS);
  const rest = items.length - shown.length;
  const groups = [];
  shown.forEach((it) => {
    const b = bucketOf(it);
    if (!groups.length || groups.at(-1).name !== b) groups.push({ name: b, items: [] });
    groups.at(-1).items.push(it);
  });

  return (
    <section className="wrap section next" aria-labelledby="next-title">
      <div className="section-head">
        <h2 id="next-title">What changes next</h2>
        <p className="sub">
          Pauses ending and votes coming up across Illinois. Dates the record only gives as a month
          are shown that way.
        </p>
      </div>
      {groups.map((g) => (
        <div key={g.name} className="next-group">
          <h3>{g.name}</h3>
          <ul>
            {g.items.map((it) => (
              <li key={it.id} className={`next-item st-${it.status}`}>
                <span className="next-when">
                  {it.exact || it.text.length <= 24
                    ? <span className="num">{it.exact ? fmtDate(it.t) : it.text}</span>
                    : <span className="next-text">{it.text}</span>}
                  {it.exact && <span className="next-days num">in {it.days} days</span>}
                </span>
                <span className="next-place">
                  {it.place}<em>{it.type}{it.type !== 'County' ? `, ${it.county} County` : ''}</em>
                </span>
                <span className="next-what">
                  {it.status === 'pause_in_effect' ? 'Pause set to end' : (it.exact ? it.text : it.statusLabel)}
                </span>
                {it.source && (
                  <a className="next-source" href={it.source.url} target="_blank" rel="noreferrer">{it.source.label}</a>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div className="next-gate">
        <p>
          {rest > 0 ? <><span className="num">{rest}</span> more dates are on the calendar. </> : null}
          Rules Watch subscribers get an alert before each one.
        </p>
        <a className="btn btn-primary" href="#offers">Get Rules Watch</a>
      </div>
    </section>
  );
}

/* ---------- Who it's for ---------- */

const BUYERS = [
  {
    who: 'Developers and site selectors',
    gets: 'Know when a pause ends, a draft posts or a vote is set in the towns and counties on your list.',
    cta: 'See Rules Watch', href: '#offers',
  },
  {
    who: 'Land use attorneys',
    gets: 'Illinois data center rules compared provision by provision for a client matter, with a link to each source.',
    cta: 'See the comparison memo', href: '#offers',
  },
  {
    who: 'Investors',
    gets: 'A short call on which Illinois counties are open, paused or writing rules, and what changes next.',
    cta: 'Book a call', href: BOOK_CALL,
  },
  {
    who: 'Consulting firms',
    gets: 'A named subconsultant for Illinois data center rules and for checking the claims in a proposal.',
    cta: 'See subconsultant work', href: '#offers',
  },
  {
    who: 'Towns and counties',
    gets: 'The tracker and the weekly email are free for Illinois local governments.',
    cta: 'Get weekly updates', href: '#brief',
  },
];

function WhoFor() {
  return (
    <section className="wrap section who" id="who" aria-labelledby="who-title">
      <div className="section-head">
        <h2 id="who-title">Who it&rsquo;s for</h2>
        <p className="sub">One record of Illinois rules, used five ways.</p>
      </div>
      <ul className="sheet">
        {BUYERS.map((b) => (
          <li key={b.who} className="who-row">
            <h3>{b.who}</h3>
            <p>{b.gets}</p>
            <a className="btn btn-secondary" href={b.href}>{b.cta}</a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Offers ---------- */

const OFFERS = [
  {
    name: 'Rules Watch',
    what: 'An alert before each hearing, vote and pause end in the places you pick, with the source and what changed.',
    price: '$300', per: 'per month',
    cta: 'Start Rules Watch', subject: 'Rules Watch subscription',
  },
  {
    name: 'Site screen',
    what: 'One parcel: the local rules that apply, buildable acres after setbacks, and distance to power.',
    price: '$2,500', per: 'per site',
    cta: 'Request a site screen', subject: 'Site screen request',
  },
  {
    name: 'Comparison memo',
    what: "Illinois data center rules compared provision by provision, built around your question or your draft.",
    price: '$1,500', per: 'per memo',
    cta: 'Request a memo', subject: 'Comparison memo request',
  },
  {
    name: 'Subconsultant work',
    what: 'Rules comparisons and claim checks for firms reviewing a data center proposal for an Illinois city or county.',
    price: 'Hourly', per: 'quoted per project',
    cta: 'Add us to your team', subject: 'Subconsultant work',
  },
];

function Offers({ rows }) {
  const sample = useMemo(() => {
    const it = upcoming(rows).find((i) => i.exact && i.status === 'pause_in_effect');
    return it ? { ...it, row: rows.find((r) => r.id === it.id) } : null;
  }, [rows]);

  return (
    <section className="wrap section offers" id="offers" aria-labelledby="offers-title">
      <div className="section-head">
        <h2 id="offers-title">What we sell</h2>
        <p className="sub">Finished work, priced up front. {/* TODO(Quentin): add turnaround times. */}</p>
      </div>
      <ul className="sheet">
        {OFFERS.map((o) => (
          <li key={o.name} className="sheet-row">
            <h3>{o.name}</h3>
            <p>{o.what}</p>
            <span className="price"><span className="num">{o.price}</span><small>{o.per}</small></span>
            <a className="btn btn-secondary" href={mailto(o.subject)}>{o.cta}</a>
          </li>
        ))}
      </ul>
      {sample && (
        <aside className="sample-alert" aria-labelledby="sample-title">
          <p className="sample-label">Sample Rules Watch alert, built from the tracker</p>
          <p className="sample-title" id="sample-title">
            {sample.place} pause ends {fmtDate(sample.t)}, in {sample.days} days
          </p>
          <p className="sample-body">
            {sample.type}, {sample.county} County. {sample.row?.action}. In effect since {sample.row?.since}.
            Subscribers get a note like this before the date, then the agenda and any draft rules when they post.
          </p>
          {sample.source && (
            <a className="sample-source" href={sample.source.url} target="_blank" rel="noreferrer">Source: {sample.source.label}</a>
          )}
        </aside>
      )}
    </section>
  );
}

/* ---------- Method ---------- */

const STEPS = [
  ['Find it', 'We follow agendas, minutes and local reporting across Illinois.'],
  ['Confirm it', 'Each entry is checked against the official record when one is posted.'],
  ['Record it', 'Dates, what the rule covers, and a link to where it came from, for every entry.'],
  ['Re-check it', 'Every entry shows the date it was last verified.'],
];

function Method() {
  return (
    <section className="wrap section method" aria-labelledby="method-title">
      <div className="section-head">
        <h2 id="method-title">How we check every entry</h2>
        <p className="sub">We stay neutral. We never lobby and never take a side on a project.</p>
      </div>
      <ol className="steps">
        {STEPS.map(([title, text], i) => (
          <li key={title}>
            <span className="step-n num">{i + 1}</span>
            <h3>{title}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ---------- About ---------- */

function About() {
  return (
    <section className="wrap section about" id="about" aria-labelledby="about-title">
      <div className="section-head">
        <h2 id="about-title">Who's behind it</h2>
      </div>
      <div className="about-body">
        <p>
          PRISM Siting is run by Quentin Conkle Jr., a student at the University of Illinois
          Urbana-Champaign. Our comparison brief on Illinois data center rules was shared with the
          Champaign County Data Center Activities Task Force.
        </p>
        <p>
          Write to <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
        </p>
      </div>
    </section>
  );
}

/* ---------- Brief ---------- */

function Brief() {
  return (
    <section className="wrap section brief" id="brief" aria-labelledby="brief-title">
      <div className="section-head">
        <h2 id="brief-title">Weekly updates</h2>
        <p className="sub">One free email a week with new pauses, votes and rule changes across Illinois.</p>
      </div>
      <SignupForm />
    </section>
  );
}

/* ---------- Footer ---------- */

function Footer({ verified }) {
  return (
    <footer className="site-footer">
      <div className="wrap footer-row">
        <span className="wordmark"><Mark /><span>PRISM Siting</span></span>
        <nav aria-label="Footer">
          <a href="/illinois">Illinois tracker</a>
          <a href="/nuclear">Nuclear siting model</a>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </nav>
        <p className="fine">
          This is research, not legal advice.{verified ? <> Every entry checked since {fmtIso(verified)}.</> : null}
        </p>
      </div>
    </footer>
  );
}
