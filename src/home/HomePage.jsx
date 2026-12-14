import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import IllinoisMap from './IllinoisMap';
import SignupForm from './SignupForm';
import LeadForm from './LeadForm';
import chart from './timeline-chart.json';
import { bucketOf, fmtDate, fmtIso, fmtMonth, loadHomeData, upcoming } from './data';
import { EMAIL, PRODUCTS, SUBCONSULTANT, openRequest, product } from './offers';
import { STATUSES, statusInfo } from '../illinois/rules';

gsap.registerPlugin(ScrollTrigger, SplitText);

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const STORY_START = Date.UTC(2026, 0, 1);
const KEY_PLACES = ['Godfrey', 'Aurora', 'Logan County', 'Chicago', 'Lake County'];
const SITE = 'https://www.prismsiting.com';

// The live RFP the subconsultant section and the top bar speak to. Everything
// deadline-specific hides itself once `due` passes; the rest of #team stays.
const RFP = {
  city: 'City of Alton',
  title: 'Strategic Site Development & Community Benefits Advisory Services',
  due: Date.parse('2026-12-15T16:00:00-06:00'),
  dueLabel: 'Tuesday, Dec 15 at 4 PM Central',
};

// RFP Section 6, "Selection Process and Evaluation Criteria". `ours` marks the
// criteria a named records and data subconsultant speaks to.
const RFP_WEIGHTS = [
  { w: '25%', c: 'Understanding of the engagement and proposed approach' },
  { w: '20%', c: 'Relevant experience with complex development review, municipal advisory services, and data center or comparable high-impact projects', ours: true },
  { w: '20%', c: 'Experience developing and negotiating community benefits agreements or similar commitments' },
  { w: '15%', c: 'Qualifications, availability, and organization of the proposed team', ours: true },
  { w: '10%', c: 'Quality, clarity, and feasibility of the work plan and deliverables' },
  { w: '10%', c: 'Cost proposal and overall value to the City' },
];

const firstSentence = (s, max = 150) => {
  const t = String(s ?? '').trim();
  const cut = t.search(/\.\s/);
  const one = cut > 0 ? t.slice(0, cut + 1) : t;
  return one.length > max ? `${one.slice(0, max).replace(/\s+\S*$/, '')}.` : one;
};

function useNow(ms = 60_000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), ms);
    return () => window.clearInterval(id);
  }, [ms]);
  return now;
}

const timeLeft = (ms) => {
  const h = Math.floor(ms / 3_600_000);
  if (h < 1) return 'under an hour left';
  if (h < 48) return `${h} ${h === 1 ? 'hour' : 'hours'} left`;
  return `${Math.floor(h / 24)} days left`;
};

export default function HomePage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const lenisRef = useRef(null);

  useEffect(() => {
    loadHomeData().then(setData).catch((e) => setError(String(e.message ?? e)));
  }, []);

  // Smooth scroll, synced to ScrollTrigger. Off when the visitor asks for less motion.
  useEffect(() => {
    if (reducedMotion()) return undefined;
    const lenis = new Lenis({ lerp: 0.12 });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(tick); lenis.destroy(); lenisRef.current = null; };
  }, []);

  // Links like prismsiting.com/#team (and /subconsultant, which redirects there)
  // arrive before the sections exist. Once they render and the scroll story has
  // added its pinned height, go to the section.
  const ready = Boolean(data || error);
  useEffect(() => {
    if (!ready) return undefined;
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return undefined;
    const raf = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      const el = document.getElementById(id);
      if (!el) return;
      const margin = parseFloat(window.getComputedStyle(el).scrollMarginTop) || 0;
      if (lenisRef.current) lenisRef.current.scrollTo(el, { immediate: true, offset: -margin });
      else el.scrollIntoView();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [ready]);

  return (
    <div className="home">
      <a href="#main" className="skip">Skip to content</a>
      <DeadlineBar />
      <Header />
      <main id="main">
        <PaidNote />
        {error && <p className="wrap load-error">Couldn&rsquo;t load the Illinois data. {error}</p>}
        {data && (
          <>
            <Hero data={data} />
            <Trust rows={data.rows} />
            <Story data={data} />
            <Chart />
            <WhatsNext rows={data.rows} />
          </>
        )}
        {ready && (
          <>
            <WhoFor />
            <Offers />
            <Team />
            <Request />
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

/* ---------- Calls to action ---------- */

// Opens the request form (#request) with a topic picked.
function RequestLink({ topic, need, className, children }) {
  return (
    <a href="#request" className={className} onClick={() => openRequest(topic, need)}>
      {children}
    </a>
  );
}

// One verb, one button per product: Stripe checkout when its link is set,
// otherwise the request form with that product picked.
function ProductCta({ p, primary = false }) {
  const cls = `btn ${primary ? 'btn-primary' : 'btn-secondary'}`;
  if (p.href) return <a className={cls} href={p.href}>{p.cta}</a>;
  if (p.stripe) return <a className={cls} href={p.stripe}>{p.cta}</a>;
  return <RequestLink className={cls} topic={p.topic}>{p.cta}</RequestLink>;
}

/* ---------- Top of page ---------- */

function DeadlineBar() {
  const now = useNow();
  if (now >= RFP.due) return null;
  return (
    <aside className="deadline-bar" aria-label="Open RFP">
      <div className="wrap deadline-row">
        <p>
          Bidding on the {RFP.city}&rsquo;s data center advisory RFP? Section 7 requires your proposal to
          name and cost every subconsultant. Due {RFP.dueLabel}
          <span className="deadline-left num"> ({timeLeft(RFP.due - now)})</span>.
        </p>
        <a href="#team">Get the free subconsultant one-pager</a>
      </div>
    </aside>
  );
}

function PaidNote() {
  const [p] = useState(() => {
    const key = new URLSearchParams(window.location.search).get('paid');
    return key ? product(key) : null;
  });
  if (!p) return null;
  return (
    <div className="wrap">
      <p className="paid-note" role="status">
        <strong>Payment received for {p.name}.</strong> Stripe has emailed your receipt. Quentin will
        write to you from {EMAIL} to get started
        {p.key === 'rules-watch' ? ' and confirm the places you want watched' : ''}.
      </p>
    </div>
  );
}

function Header() {
  return (
    <header className="site-header">
      <div className="wrap header-row">
        <a href="/" className="wordmark" aria-label="PRISM Siting home">
          <Mark />
          <span>PRISM Siting</span>
        </a>
        <nav aria-label="Main">
          <a href="/illinois">Tracker</a>
          <a href="#offers">Services</a>
          <a href="#team">For consulting firms</a>
          <a href="#about">About</a>
        </nav>
        <a className="btn btn-primary btn-sm" href="#brief">Get the weekly</a>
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
        .from('.hero .lead, .hero .hero-stake, .hero .actions', { y: 16, opacity: 0, duration: 0.7, stagger: 0.08 }, '-=0.6')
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
          PRISM Siting is the record layer for Illinois data center siting: every county, city and
          village that has paused data centers or written rules for them, with a source and the date
          we last checked it. Built for consulting firms, investors, land use attorneys and site
          selectors.
        </p>
        <p className="hero-stake">
          Without it, you&rsquo;re back to reading agendas and filing FOIA requests in{' '}
          <span className="num">{rows.length}</span> places yourself. The date you miss is the one that
          costs you.
        </p>
        <div className="actions">
          <a className="btn btn-primary" href="/illinois">See the tracker</a>
          <RequestLink className="btn btn-secondary" topic="Book a call">Book a call</RequestLink>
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

/* ---------- Trust strip ---------- */

// Only proof that exists. These outlets and offices are sources the record
// cites, not outlets that have written about PRISM Siting, and the copy says so.
const NAMED_SOURCES = [
  'City of Aurora', 'Lake County', 'CBS Chicago', 'Shaw Local', 'RiverBender',
  'Illinois Times', 'Rock River Current', '25 News', 'Northwest Herald',
];

function Trust({ rows }) {
  const { named, more, newest, oldest } = useMemo(() => {
    const all = new Set(rows.flatMap((r) => r.sources.map((s) => s.label)));
    const inRecord = NAMED_SOURCES.filter((s) => all.has(s));
    const dates = rows.map((r) => r.last_verified).filter(Boolean).sort();
    return { named: inRecord, more: all.size - inRecord.length, newest: dates.at(-1), oldest: dates[0] };
  }, [rows]);

  return (
    <section className="wrap trust" aria-label="Why the record holds up">
      <ul className="trust-list">
        <li>
          <h3>Shared with the Champaign County Data Center Activities Task Force</h3>
          <p>Our comparison brief on Illinois data center rules was shared with the county&rsquo;s task force.</p>
        </li>
        <li>
          <h3>Built on what local governments and the press put on the record</h3>
          <p>
            {named.join(', ')}{more > 0 ? `, and ${more} more sources` : ''}. Every entry links to
            the one it came from.
          </p>
        </li>
        <li>
          <h3>Re-checked, with the date shown</h3>
          <p>
            Updated <span className="num">{fmtIso(newest)}</span>. Every entry re-checked since{' '}
            <span className="num">{fmtIso(oldest)}</span>. A record is only as good as the date it was
            last checked.
          </p>
        </li>
      </ul>
    </section>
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
            not that there isn&rsquo;t one.{' '}
            <RequestLink topic="Check a place" need={`Please check ${q.trim()} for data center rules or a pause.`}>
              Ask us to check it
            </RequestLink>.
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

/* ---------- 2026 in one chart ---------- */

function Chart() {
  const png = `${SITE}${chart.src}`;
  const share = `mailto:?subject=${encodeURIComponent('Illinois data center actions in 2026, in one chart')}&body=${encodeURIComponent(
    `${chart.places} Illinois counties, cities and villages acted on data centers in 2026.\n\nChart: ${png}\nEvery entry, with sources: ${SITE}/illinois`,
  )}`;

  return (
    <section className="wrap section chart" id="chart" aria-labelledby="chart-title">
      <div className="section-head">
        <h2 id="chart-title">2026 in one chart</h2>
        <p className="sub">
          Forward it, drop it in a deck or bring it to a board meeting. It&rsquo;s drawn from the
          tracker, and every point on it has a source there.
        </p>
      </div>
      <figure className="chart-fig">
        <img src={chart.src} width={chart.width} height={chart.height} alt={chart.alt} loading="lazy" decoding="async" />
        <figcaption className="chart-actions">
          <span>Chart as of <span className="num">{fmtIso(chart.asOf)}</span>.</span>
          <a href={chart.src} download="PRISM-Siting_Illinois-data-center-actions-2026.png">Download the chart</a>
          <a href={share}>Email it to a colleague</a>
        </figcaption>
      </figure>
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

  const sample = useMemo(() => {
    const it = items.find((i) => i.exact && i.status === 'pause_in_effect');
    return it ? { ...it, row: rows.find((r) => r.id === it.id) } : null;
  }, [items, rows]);

  return (
    <section className="wrap section next" id="next" aria-labelledby="next-title">
      <div className="section-head">
        <h2 id="next-title">What changes next</h2>
        <p className="sub">
          Pauses ending and votes coming up across Illinois. Miss one and a pause can end, or a rule
          can pass, before you hear about it. Dates the record only gives as a month are shown that way.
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
        {sample && (
          <aside className="sample-alert" aria-labelledby="sample-title">
            <p className="sample-label">Sample Rules Watch alert, built from today&rsquo;s tracker</p>
            <p className="sample-meta"><span>From</span>PRISM Siting Rules Watch</p>
            <p className="sample-meta"><span>Subject</span>
              <strong id="sample-title">{sample.place} pause ends {fmtDate(sample.t)}, in {sample.days} days</strong>
            </p>
            <p className="sample-body">
              {sample.type}, {sample.county} County. {sample.row?.action}. In effect since {sample.row?.since}.
              We&rsquo;ll send the agenda and any draft rules when they post, and tell you what
              changed after the board votes.
            </p>
            {sample.source && (
              <a className="sample-source" href={sample.source.url} target="_blank" rel="noreferrer">Source: {sample.source.label}</a>
            )}
          </aside>
        )}
        <div className="gate-pitch">
          <p className="gate-lead">
            {rest > 0 ? <><span className="num">{rest}</span> more dates are on the calendar after these.</> : 'More dates are added as boards set them.'}
          </p>
          <p>
            Rules Watch sends an alert like this one before each hearing, vote and pause end in the
            places you pick. Without it, you find out from the minutes, after the vote.
          </p>
          <ProductCta p={product('rules-watch')} primary />
          <p className="gate-fine">$300 a month.</p>
        </div>
      </div>
    </section>
  );
}

/* ---------- Who it's for ---------- */

const BUYERS = [
  {
    who: 'Developers and site selectors',
    gets: 'The local rules on a parcel before you commit to it: what applies, buildable acres after setbacks, and distance to power.',
    p: product('site-screen'),
  },
  {
    who: 'Land use attorneys',
    gets: 'Illinois data center rules compared provision by provision for a client matter, with a link to each source.',
    p: product('memo'),
  },
  {
    who: 'Investors',
    gets: 'Which Illinois counties and towns are open, paused or writing rules, and an alert before that changes.',
    p: product('rules-watch'),
  },
  {
    who: 'Consulting firms',
    gets: 'A named subconsultant for Illinois data center rules and the public record, with a one-pager ready before your bid is due.',
    p: SUBCONSULTANT,
  },
  {
    who: 'Towns and counties',
    gets: 'The tracker and the weekly email are free for Illinois local governments.',
    p: { cta: 'Get the weekly', href: '#brief' },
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
            <ProductCta p={b.p} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Offers ---------- */

function Offers() {
  const canPay = PRODUCTS.some((p) => p.stripe);
  return (
    <section className="wrap section offers" id="offers" aria-labelledby="offers-title">
      <div className="section-head">
        <h2 id="offers-title">What we sell</h2>
        <p className="sub">
          Finished work, priced up front.{canPay ? ' Pay by card here, or ask a question first.' : ''}
        </p>
      </div>
      <ul className="sheet">
        {PRODUCTS.map((p) => (
          <li key={p.key} className="sheet-row">
            <h3>{p.name}</h3>
            <p>{p.deliverable}</p>
            <span className="price"><span className="num">{p.price}</span><small>{p.per}</small></span>
            <span className="sheet-cta">
              <ProductCta p={p} primary={p.key === 'rules-watch'} />
              {p.stripe && (
                <RequestLink className="sheet-ask" topic={p.topic}>Questions first? Ask here</RequestLink>
              )}
            </span>
          </li>
        ))}
        <li className="sheet-row">
          <h3>{SUBCONSULTANT.name}</h3>
          <p>{SUBCONSULTANT.deliverable}</p>
          <span className="price"><span className="num">{SUBCONSULTANT.price}</span><small>{SUBCONSULTANT.per}</small></span>
          <span className="sheet-cta"><ProductCta p={SUBCONSULTANT} /></span>
        </li>
      </ul>
    </section>
  );
}

/* ---------- Subconsultant (#team) ---------- */

function Team() {
  const now = useNow();
  const open = now < RFP.due;
  return (
    <section className="wrap section team" id="team" aria-labelledby="team-title">
      <div className="section-head">
        <h2 id="team-title">Add a records and data subconsultant before your bid is due</h2>
        <p className="sub">
          For consulting firms bidding on an Illinois city or county data center RFP. You get a named
          subconsultant for the local rules and the public record, with the roles, qualifications,
          availability, rates and costs your Project Team and Cost Proposal sections ask for.
        </p>
      </div>

      {open && (
        <div className="rfp-callout">
          <div className="rfp-head">
            <p className="rfp-name">{RFP.city}: {RFP.title}</p>
            <p className="rfp-due">
              Proposals due {RFP.dueLabel}. <span className="num">{timeLeft(RFP.due - now)}</span>.
            </p>
          </div>
          <ul className="rfp-points">
            <li className="rfp-lead">
              <strong>The City&rsquo;s submittal requirements ask for subconsultants by name and by
              cost.</strong> Section 7, Project Team: &ldquo;Identify the project manager and all key
              personnel and subconsultants. Include roles, responsibilities, relevant qualifications, and
              availability.&rdquo; Section 7, Cost Proposal: &ldquo;Provide hourly rates by
              classification, estimated hours and costs by task, reimbursable expenses, subconsultant
              costs and markups, escalation provisions, and a proposed not-to-exceed amount.&rdquo; The
              one-pager gives you our entry for each.
            </li>
            <li>
              <strong>The City wants specialists on the team.</strong> Asked whether the consultant&rsquo;s
              team should include sound, air and water specialists, the Dec 9 Q&amp;A addendum answers:
              &ldquo;The consultant&rsquo;s team should include these specialists.&rdquo;
            </li>
            <li>
              <strong>The City weighs how soon you can start.</strong> Section 6 says it may consider
              &ldquo;the respondent&rsquo;s capacity to begin work promptly.&rdquo; We can start the day
              after selection.
            </li>
            <li>
              <strong>The work is a review of a real proposal.</strong> Per the addendum, TerraWatt
              &ldquo;has submitted a formal rezoning application along with conceptual engineering/site
              plans.&rdquo;
            </li>
            <li>
              <strong>The groundwork is done.</strong> We checked 39 of TerraWatt&rsquo;s public claims
              against the record on Nov 14 and listed eight gaps in the public record on Dec 3.
            </li>
          </ul>
          <div className="rfp-weights">
            <p className="rfp-weights-title">
              Section 6 evaluation criteria, with the City&rsquo;s suggested weights
            </p>
            <ul>
              {RFP_WEIGHTS.map((r) => (
                <li key={r.c} className={r.ours ? 'is-ours' : undefined}>
                  <span className="num">{r.w}</span>
                  <span>
                    {r.c}
                    {r.ours && <em>A named data center subconsultant speaks to this.</em>}
                  </span>
                </li>
              ))}
            </ul>
            <p className="rfp-weights-note">The City notes the weights may be adjusted before evaluation.</p>
          </div>
        </div>
      )}

      <div className="team-grid">
        <div className="onepager">
          <h3>The one-pager, free before your deadline</h3>
          <dl>
            <div>
              <dt>Scope</dt>
              <dd>
                The records and data workstream, mapped to the RFP&rsquo;s own section numbers: local
                rules compared with other Illinois communities on power, water, noise and generators;
                information-gap memos and requests for information on the application; community
                benefits terms benchmarked against other Illinois data center agreements in the public
                record.
              </dd>
            </div>
            <div>
              <dt>Rate sheet</dt>
              <dd>
                <span className="num">$100</span> an hour with a cap set for the RFP, and hours shown by
                task.{open && <> For Alton, the cap is <span className="num">$3,500</span>.</>} We can start
                the day after selection.
              </dd>
            </div>
            <div>
              <dt>Bio</dt>
              <dd>
                Quentin Conkle Jr. runs PRISM Siting and studies at the University of Illinois
                Urbana-Champaign. His comparison brief on Illinois data center rules was shared with the
                Champaign County Data Center Activities Task Force.
              </dd>
            </div>
            <div>
              <dt>Conflicts</dt>
              <dd>
                No ties to {open ? 'TerraWatt, Alton Steel, Ameren or ' : ''}any data center developer.
                We never lobby and never take a side on a project.
              </dd>
            </div>
          </dl>
          <p className="onepager-fine">
            Ready to paste into your Project Team section. Free whether or not you add us.
          </p>
        </div>
        <div className="team-form">
          <h3>Get the one-pager</h3>
          <LeadForm
            id="team"
            topics={['Subconsultant one-pager']}
            defaultTopic="Subconsultant one-pager"
            companyLabel="Firm"
            companyRequired
            needLabel="Which RFP, and when is it due?"
            needPlaceholder={open ? `${RFP.city}, due Dec 15 at 4 PM. Anything your team still needs covered.` : 'The city or county, the RFP name and the due date.'}
            submitLabel="Send me the one-pager"
            doneText="Got it. The one-pager is on its way to your inbox, before your deadline."
          />
        </div>
      </div>
    </section>
  );
}

/* ---------- Request (#request) ---------- */

function Request() {
  return (
    <section className="wrap section request" id="request" aria-labelledby="request-title">
      <div className="section-head">
        <h2 id="request-title">Tell us what you need</h2>
        <p className="sub">
          Book a call, request a site screen or a memo, or ask us to check a place. You&rsquo;ll hear
          back from Quentin by email.
        </p>
      </div>
      <LeadForm id="req" listen />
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
        <h2 id="about-title">Who&rsquo;s behind it</h2>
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
        <p className="sub">
          One free email a week with new pauses, votes and rule changes across Illinois. The easiest
          way to keep the record in front of you.
        </p>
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
          <a href="#offers">Services</a>
          <a href="#team">For consulting firms</a>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </nav>
        <nav aria-label="Tools" className="footer-tools">
          <span>Tools</span>
          <a href="/nuclear">Nuclear siting model</a>
        </nav>
        <p className="fine">
          This is research, not legal advice.{verified ? <> Every entry checked since {fmtIso(verified)}.</> : null}
        </p>
      </div>
    </footer>
  );
}
