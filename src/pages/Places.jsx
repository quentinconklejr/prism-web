import { geoMercator, geoPath } from 'd3-geo';
import { DEALS } from '../deals/record';
import { DETAIL_FIELDS, countyKey, formatIsoDate, looseDate, statusInfo, statusRank } from '../illinois/rules';
import { slugOf } from '../illinois/slug';
import { paysText } from './Deals';
import { Ask, Cite, Crumbs, crumbsLd, SITE, Shell } from './Shell';

const W = 420, H = 720;
const rad = Math.PI / 180;
const miles = ([a, b], [c, d]) => {
  const h = Math.sin(((d - b) * rad) / 2) ** 2 + Math.cos(b * rad) * Math.cos(d * rad) * Math.sin(((c - a) * rad) / 2) ** 2;
  return 7918 * Math.asin(Math.sqrt(h));
};

// Where each entry sits, and the map all of the place pages draw from.
export function atlas(rows, geo, outline, centroid) {
  const proj = geoMercator().fitExtent([[8, 8], [W - 8, H - 8]], outline);
  const path = geoPath(proj).digits(1);
  const counties = new Map(geo.features.map((f) => [countyKey(f.properties.NAME), f]));
  const at = new Map(rows.map((r) => [r.id, r.isCounty || r.lat == null ? centroid(counties.get(r.countyKey).geometry) : [r.lon, r.lat]]));
  return { outline: path(outline), county: (k) => path(counties.get(k)), dot: (id) => proj(at.get(id)).map((n) => Math.round(n * 10) / 10), at, rows };
}

function Locator({ row, atlas: a }) {
  const [x, y] = a.dot(row.id);
  return (
    <svg className="locator" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${row.jurisdiction} on a map of Illinois, with every other tracked place marked.`}>
      <path d={a.outline} className="lo-state" />
      <path d={a.county(row.countyKey)} className={`lo-county${row.isCounty ? ' is-it' : ''}`} />
      {a.rows.filter((r) => r.id !== row.id).map((r) => { const [cx, cy] = a.dot(r.id); return <circle key={r.id} cx={cx} cy={cy} r="3.2" className="lo-dot" />; })}
      {!row.isCounty && <circle cx={x} cy={y} r="9" className="lo-here" />}
    </svg>
  );
}

const fullName = (r) => (r.isCounty ? r.jurisdiction : `${r.jurisdiction}, Illinois`);
const sentence = (s) => (/[.!?]$/.test(s) ? s : `${s}.`);
const ANSWER = {
  pause_in_effect: (r) => `Yes. ${r.jurisdiction} has a pause on data centers in effect.`,
  pause_proposed: (r) => `Not yet. A pause is proposed in ${r.jurisdiction}, and it hasn’t passed.`,
  rules_adopted: (r) => `No pause. ${r.jurisdiction} has adopted rules for data centers.`,
  other_action: (r) => `No pause that we can confirm. ${r.jurisdiction} has taken other action on data centers.`,
};

export function PlacePage({ row: r, atlas: a }) {
  const info = statusInfo(r.status);
  const rows = a.rows;
  const deals = r.isCounty ? DEALS.filter((d) => countyKey(d.county) === r.countyKey) : DEALS.filter((d) => d.town === r.jurisdiction);
  const near = rows.filter((x) => x.id !== r.id).map((x) => ({ x, mi: miles(a.at.get(r.id), a.at.get(x.id)) })).sort((p, q) => p.mi - q.mi).slice(0, 6);
  const county = !r.isCounty && rows.find((x) => x.isCounty && x.countyKey === r.countyKey);
  const inside = r.isCounty ? rows.filter((x) => !x.isCounty && x.countyKey === r.countyKey) : [];
  const facts = [
    ['Status', info.label], ['Since', r.since || 'Not stated'], ['Ends or next step', r.ends_or_next_step || 'Not stated'],
    ...DETAIL_FIELDS.filter(([k]) => r[k]).map(([k, l]) => [l, r[k]]),
  ];
  return (
    <Shell page="illinois">
      <section className="phead on-ox" data-section-tone="dark">
        <div className="wrap phead-grid is-map">
          <div>
            <Crumbs items={[['Illinois tracker', '/illinois'], [r.isCounty ? r.jurisdiction : `${r.county} County`, null]]} />
            <h1>{r.isCounty ? r.jurisdiction : r.jurisdiction} data center rules</h1>
            <p className="phead-lead"><strong>{ANSWER[r.status]?.(r) ?? info.label}</strong> {sentence(r.action)}</p>
            <p className={`status st-${r.status} phead-status`}>{info.label}{r.since ? `, since ${r.since}` : ''}. Checked {formatIsoDate(r.last_verified)}.</p>
          </div>
          <Locator row={r} atlas={a} />
        </div>
      </section>

      <section className="psec" data-section-tone="light">
        <div className="wrap psec-grid">
          <h2>What it says</h2>
          <div>
            <dl className="facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            <p className="scope">{r.isCounty
              ? 'A county’s action covers land outside city and village limits. Cities and villages in the county set their own rules.'
              : `This covers land inside ${r.jurisdiction}. Land outside its limits follows county rules.`}</p>
          </div>
        </div>
        <div className="wrap psec-grid">
          <h2>Sources</h2>
          <ul className="doclist is-wide">
            {r.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.label}</a><span>{new URL(s.url).hostname.replace(/^www\./, '')}</span></li>)}
          </ul>
        </div>
        {deals.length > 0 && (
          <div className="wrap psec-grid">
            <h2>Signed deals {r.isCounty ? `in ${r.jurisdiction}` : 'here'}</h2>
            <ul className="rowlist">{deals.map((d) => <li key={d.slug}><a href={`/deals/${d.slug}`}><strong>{d.name}</strong><span>{d.town}, {d.date}</span><em>{paysText(d)}</em></a></li>)}</ul>
          </div>
        )}
      </section>

      <section className="psec is-slate" data-section-tone="slate">
        <div className="wrap psec-grid">
          <h2>Nearby</h2>
          <div>
            {!r.isCounty && <p className="near-county">{county ? <><a href={`/illinois/${slugOf(county.jurisdiction)}`}>{county.jurisdiction}</a>: {statusInfo(county.status).label.toLowerCase()}.</> : `We track no action by ${r.county} County.`}</p>}
            {r.isCounty && <p className="near-county">{inside.length ? <>Inside {r.jurisdiction}: {inside.map((x, i) => <span key={x.id}>{i ? ', ' : ''}<a href={`/illinois/${slugOf(x.jurisdiction)}`}>{x.jurisdiction}</a> ({statusInfo(x.status).label.toLowerCase()})</span>)}.</> : `We track no city or village action inside ${r.jurisdiction}.`}</p>}
            <ul className="rowlist">
              {near.map(({ x, mi }) => (
                <li key={x.id}><a href={`/illinois/${slugOf(x.jurisdiction)}`}><strong>{x.jurisdiction}</strong><span className={`status st-${x.status}`}>{statusInfo(x.status).label}</span><em>{Math.max(1, Math.round(mi))} miles</em></a></li>
              ))}
            </ul>
            <p className="after"><a className="btn btn-line" href="/illinois">Open the full tracker</a></p>
          </div>
        </div>
        <div className="wrap"><Cite title={`${r.jurisdiction} data center rules`} path={`/illinois/${slugOf(r.jurisdiction)}`} checked={r.last_verified} /></div>
      </section>
      <Ask
        title={`Watching ${r.jurisdiction}?`} topic="Rules Watch" label="Start Rules Watch"
        text="Rules Watch emails you before each hearing, vote and pause end in the places you pick, with the agenda and the draft. $300 a month."
        need={`Please watch ${fullName(r)}.`}
      />
    </Shell>
  );
}

export const placeMeta = (r) => {
  const path = `/illinois/${slugOf(r.jurisdiction)}`;
  const d = `${ANSWER[r.status]?.(r) ?? statusInfo(r.status).label} ${sentence(r.action)}`;
  return {
    path,
    title: `${r.isCounty ? r.jurisdiction : `${r.jurisdiction}, Illinois`} data center rules and moratorium status | PRISM Siting`,
    description: d.length > 158 ? `${d.slice(0, 155).replace(/\s+\S*$/, '')}…` : d,
    image: '/img/og.jpg', imageAlt: 'A page of a signed Illinois agreement with a clause highlighted.',
    lastmod: r.last_verified,
    ld: [
      { '@type': 'WebPage', name: `${r.jurisdiction} data center rules`, description: d, url: SITE + path, dateModified: r.last_verified, inLanguage: 'en-US', publisher: { '@type': 'Organization', name: 'PRISM Siting', url: SITE }, about: { '@type': 'AdministrativeArea', name: fullName(r) } },
      crumbsLd([['Illinois tracker', '/illinois'], [r.jurisdiction, path]]),
    ],
  };
};

// The A to Z list under the tracker map. Plain links, so every entry can be found
// by search engines and by anyone with scripts off.
export function Directory({ rows }) {
  const list = [...rows].sort((x, y) => x.jurisdiction.localeCompare(y.jurisdiction));
  const groups = [...new Set(rows.map((r) => r.status))].sort((x, y) => statusRank(x) - statusRank(y));
  return (
    <section className="directory" aria-labelledby="directory-title">
      <div className="dir-in">
        <h2 id="directory-title">Every place, A to Z</h2>
        {groups.map((g) => (
          <div key={g} className="dir-group">
            <h3 className={`status st-${g}`}>{statusInfo(g).label} ({list.filter((r) => r.status === g).length})</h3>
            <ul>{list.filter((r) => r.status === g).map((r) => <li key={r.id}><a href={`/illinois/${slugOf(r.jurisdiction)}`}>{r.jurisdiction}</a></li>)}</ul>
          </div>
        ))}
        <p className="dir-more"><a href="/deals">Signed deals</a><a href="/state-bills">State bills</a><a href="/state-tax-deals">State tax deals</a><a href="/method">Method and corrections</a></p>
      </div>
    </section>
  );
}

export const nextUp = (rows, from) => rows.map((r) => ({ r, t: looseDate(r.ends_or_next_step) })).filter((x) => x.t && x.t >= from).sort((x, y) => x.t - y.t);
