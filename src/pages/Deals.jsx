import { Highlights } from '../home/Highlights';
import { CHECKED, COUNTS, DEALS, DOCS, FIVE, HELD, PAGES, STATUS, source, usd } from '../deals/record';
import { slugOf } from '../illinois/slug';
import { statusInfo } from '../illinois/rules';
import { Ask, Cite, Crumbs, crumbsLd, SITE, Shell } from './Shell';

const KIND = { Joliet: 'city', Yorkville: 'city', 'Rolling Meadows': 'city', Aurora: 'city', Morris: 'city', DeKalb: 'city', 'Wood Dale': 'city' };
const townWord = (t) => KIND[t] ?? 'village';
const gallery = (d) => [...FIVE.map(([k]) => d.five[k]), ...d.more].some((t) => t.cite && PAGES[t.cite].img !== PAGES[d.show]?.img);
export const paysText = (d) => d.paysText ?? (d.pays ? usd(d.pays) : 'None found');

function PageLink({ term, name }) {
  const s = source(term);
  if (!s) return <span className="no-page">Not on file</span>;
  if (!s.href) return <span className="no-page">Page {s.page}, by records request</span>;
  return <a className="cite" href={s.href} target="_blank" rel="noreferrer" aria-label={`Page ${s.page} of ${s.name}, for ${name}. Opens the official document.`}>Page {s.page}</a>;
}

function Terms({ rows, deal }) {
  return (
    <dl className="terms">
      {rows.map(({ label, ...t }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>
            <strong>{t.v}</strong>
            <span>{t.t}</span>
          </dd>
          <dd className="terms-page"><PageLink term={t} name={`${deal.name}, ${label}`} />{t.d && <small>{DOCS[t.d].name}</small>}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Leaf({ cite }) {
  const p = PAGES[cite];
  if (!p) return null;
  const doc = DOCS[p.img.replace('/record/', '').replace(/-p\d+\.webp$/, '')];
  return (
    <figure className="doc">
      <div className="leaf">
        <img src={p.img} width="1240" height="1605" alt={`Page ${p.page} of ${doc.name} with the payment or rule clause highlighted.`} />
        <Highlights cites={[cite]} on={() => true} delay={500} />
      </div>
      <figcaption>{doc.name}, PDF page {p.page}</figcaption>
    </figure>
  );
}

// Every other page of the agreement we have an image of, with its clauses marked.
function Gallery({ deal: d }) {
  const skip = PAGES[d.show]?.img;
  const by = new Map();
  [...FIVE.map(([k, label]) => ({ label, ...d.five[k] })), ...d.more].filter((t) => t.cite && PAGES[t.cite].img !== skip).forEach((t) => {
    const g = by.get(PAGES[t.cite].img) ?? { t, cites: [], labels: [] };
    if (!g.cites.includes(t.cite)) g.cites.push(t.cite);
    g.labels.push(t.label);
    by.set(PAGES[t.cite].img, g);
  });
  if (!by.size) return null;
  return (
    <section className="psec is-slate gallery" data-section-tone="slate">
      <div className="wrap">
        <h2>Read the pages</h2>
        <ul>
          {[...by].map(([img, g]) => (
            <li key={img}>
              <figure>
                <a className="leaf" href={img} aria-label={`Open page ${g.t.p} of ${DOCS[g.t.d].name} full size`}>
                  <img src={img} width="1240" height="1605" loading="lazy" alt={`Page ${g.t.p} of ${DOCS[g.t.d].name}, with the clause on ${g.labels[0].toLowerCase()} highlighted.`} />
                  <Highlights cites={g.cites} on={() => true} />
                </a>
                <figcaption><strong>{g.labels.join(', ')}</strong><span>{DOCS[g.t.d].name}, PDF page {g.t.p}</span></figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function DealPage({ deal: d, rows }) {
  const town = rows.find((r) => !r.isCounty && r.jurisdiction === d.town);
  const county = rows.find((r) => r.isCounty && r.county === d.county);
  const docs = [...new Set([...FIVE.map(([k]) => d.five[k]), ...d.more].map((t) => t.d).filter(Boolean))];
  const others = [...DEALS].filter((x) => x !== d)
    .sort((a, b) => (b.town === d.town) - (a.town === d.town) || (b.county === d.county) - (a.county === d.county) || (b.pays ?? 0) - (a.pays ?? 0)).slice(0, 4);
  return (
    <Shell page="deals">
      <section className="phead on-ox" data-section-tone="dark">
        <div className={`wrap phead-grid${d.show ? '' : ' is-plain'}`}>
          <div>
            <Crumbs items={[['Signed deals', '/deals'], [d.town, null]]} />
            <h1>{d.name}</h1>
            <p className="phead-lead">{d.lead}</p>
            <dl className="phead-facts">
              <div><dt>Where</dt><dd>{d.town}, {d.county} County</dd></div>
              <div><dt>Developer</dt><dd>{d.who}</dd></div>
              <div><dt>Date</dt><dd>{d.date}</dd></div>
              {d.size && <div><dt>Size</dt><dd>{d.size}</dd></div>}
              <div className="is-wide"><dt>{STATUS[d.status]}</dt><dd>{d.statusText}</dd></div>
            </dl>
          </div>
          {d.show && <Leaf cite={d.show} />}
        </div>
      </section>

      <section className="psec" data-section-tone="light">
        <div className="wrap psec-grid">
          <h2>The five terms that matter first</h2>
          <Terms deal={d} rows={FIVE.map(([k, label]) => ({ label: label.replace('the town', d.town), ...d.five[k] }))} />
        </div>
        {d.more.length > 0 && (
          <div className="wrap psec-grid">
            <h2>Also in the agreement</h2>
            <Terms deal={d} rows={d.more} />
          </div>
        )}
      </section>

      <Gallery deal={d} />

      <section className={`psec${gallery(d) ? '' : ' is-slate'}`} data-section-tone={gallery(d) ? 'light' : 'slate'}>
        <div className="wrap three">
          <div>
            <h2>Documents</h2>
            <ul className="doclist">
              {docs.map((k) => (
                <li key={k}>
                  {DOCS[k].at ? <a href={DOCS[k].at(1)} target="_blank" rel="noreferrer">{DOCS[k].name}</a> : <strong>{DOCS[k].name}</strong>}
                  <span>{DOCS[k].what}{DOCS[k].at ? '' : '. Obtained by public records request.'}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Not on file</h2>
            {d.gaps.length ? <ul className="doclist">{d.gaps.map((g) => <li key={g}><span>{g}</span></li>)}</ul> : <p>We know of no missing document for this deal.</p>}
            {d.notes?.map((n) => <p key={n} className="doc-note">{n}</p>)}
          </div>
          <div>
            <h2>Rules in {d.town} now</h2>
            {[town, county].filter(Boolean).map((r) => (
              <p key={r.jurisdiction} className="rule-now"><a href={`/illinois/${slugOf(r.jurisdiction)}`}>{r.jurisdiction}</a><span className={`status st-${r.status}`}>{statusInfo(r.status).label}</span></p>
            ))}
            {!town && <p>We track no data center pause or rule by the {townWord(d.town)} itself{county ? '' : `, or by ${d.county} County`}.</p>}
            {town && !county && <p>We track no action by {d.county} County.</p>}
          </div>
        </div>
      </section>

      <section className={`psec${gallery(d) ? ' is-slate' : ''}`} data-section-tone={gallery(d) ? 'slate' : 'light'}>
        <div className="wrap psec-grid">
          <h2>Compare it</h2>
          <div>
            <ul className="rowlist">
              {others.map((o) => (
                <li key={o.slug}><a href={`/deals/${o.slug}`}><strong>{o.name}</strong><span>{o.town}, {o.date}</span><em>{paysText(o)}</em></a></li>
              ))}
            </ul>
            <p className="after"><a className="btn btn-line" href="/deals">See all {COUNTS.deals} deals</a></p>
          </div>
        </div>
        <div className="wrap"><Cite title={`${d.name}, ${d.town}`} path={`/deals/${d.slug}`} checked={CHECKED} /></div>
      </section>
      <Ask
        title="Negotiating one of these?" topic="Comparison memo" label="Ask for a comparison"
        text="We compare your draft with what other Illinois towns signed, provision by provision, with the page for every line."
        need={`I'd like to compare a draft with ${d.name} in ${d.town}.`}
      />
    </Shell>
  );
}

const LOCK = { yes: 'Limits later rules', no: 'Later rules apply', none: 'No term found' };

export function DealsIndex() {
  const paid = DEALS.filter((d) => d.pays > 0).sort((a, b) => b.pays - a.pays);
  const max = paid[0].pays;
  return (
    <Shell page="deals">
      <section className="phead on-ox" data-section-tone="dark">
        <div className="wrap phead-grid is-plain">
          <div>
            <h1>What Illinois towns signed</h1>
            <p className="phead-lead">
              {COUNTS.deals} data center agreements in {COUNTS.towns} Illinois towns, read from the documents themselves.
              Every term has its page number, and a link to the official copy when the town posts one.
            </p>
          </div>
          <dl className="bignums">
            <div><dt>${(COUNTS.paid / 1e6).toFixed(0)} million</dt><dd>promised to {COUNTS.payingTowns} towns in {COUNTS.paying} agreements, most of it owed only if the project closes or gets built</dd></div>
            <div><dt>{COUNTS.locked} of {COUNTS.deals}</dt><dd>limit which rules the town can apply to the site later</dd></div>
          </dl>
        </div>
      </section>

      <section className="psec" data-section-tone="light">
        <div className="wrap psec-grid">
          <div>
            <h2>Payments promised to each town</h2>
            <p className="lead">Direct payments named in each agreement. Taxes, land sales and money that runs to the developer are left out.</p>
          </div>
          <ul className="bars">
            {paid.map((d) => (
              <li key={d.slug}>
                <a href={`/deals/${d.slug}`}><strong>{d.town}</strong><span>{d.name}</span></a>
                <span className="bar"><i style={{ width: `${Math.max(0.4, (d.pays / max) * 100)}%` }} /></span>
                <em>{usd(d.pays)}{d.paysNote && <small>{d.paysNote}</small>}</em>
              </li>
            ))}
          </ul>
        </div>
        <div className="wrap"><p className="fine">Morris is left out because Tract pays a third of a water project, up to $10 million. Joliet’s agreement is approved, and the city had received none of the money as of December 11, 2026.</p></div>
      </section>

      <section className="psec is-slate" data-section-tone="slate" id="all">
        <div className="wrap">
          <h2>Every deal, side by side</h2>
          <div className="scroller" tabIndex={0} role="group" aria-label="Table of all deals. Scroll sideways to see every column.">
            <table className="alldeals">
              <thead><tr><th scope="col">Deal</th>{FIVE.map(([k, l]) => <th key={k} scope="col">{l}</th>)}</tr></thead>
              <tbody>
                {DEALS.map((d) => (
                  <tr key={d.slug}>
                    <th scope="row"><a href={`/deals/${d.slug}`}>{d.name}</a><span>{d.town}, {d.date}</span><span>{STATUS[d.status]}</span></th>
                    {FIVE.map(([k, l]) => (
                      <td key={k} data-label={l} className={d.five[k].d ? undefined : 'is-bare'}>
                        <strong>{d.five[k].v}</strong>
                        {k === 'rules' && d.lock !== 'none' && <span className={`lock lock-${d.lock}`}>{LOCK[d.lock]}</span>}
                        {d.five[k].d && <span className="pg">Page {d.five[k].p}</span>}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr className="held-row">
                  <th scope="row"><span className="held-name">{HELD.name}</span><span>{HELD.town}, Mar 2026</span></th>
                  <td colSpan={5}><strong>{HELD.terms} terms on file.</strong> We send this one on request, with its page numbers. <a href={`/?${new URLSearchParams({ topic: 'Agreements sample', need: 'Please send the Project Steel (Prologis, Yorkville) terms.' })}#request`}>Ask for Project Steel</a></td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="fine">No deal for Belvidere: the city signed an agreement in May 2026 for the developer to repay its costs, and on November 2 the council told staff to stop all talks. <a href="/illinois/belvidere">Belvidere’s entry</a></p>
          <Cite title="Illinois data center agreements" path="/deals" checked={CHECKED} />
        </div>
      </section>
      <Ask title="Is a signed deal missing?" topic="Check a place" need="There's an Illinois data center agreement you don't have:" label="Tell us about it" text="Send the town or the document. We read it, add it with page numbers and credit you if you’d like." />
    </Shell>
  );
}

export const dealMeta = (d) => {
  const path = `/deals/${d.slug}`;
  return {
    path,
    title: `${d.name} data center agreement, ${d.town}, Illinois | PRISM Siting`,
    description: d.lead.length > 158 ? `${d.lead.slice(0, 155).replace(/\s+\S*$/, '')}…` : d.lead,
    image: d.show ? `/img/deals/${d.slug}.jpg` : '/img/og.jpg',
    imageAlt: `${d.name}, ${d.town}: ${paysText(d)}`,
    lastmod: CHECKED,
    ld: [
      { '@type': 'Article', headline: `${d.name}, ${d.town}: what the agreement says`, description: d.lead, dateModified: CHECKED, inLanguage: 'en-US', author: { '@type': 'Person', name: 'Quentin Conkle Jr.' }, publisher: { '@type': 'Organization', name: 'PRISM Siting', url: SITE }, mainEntityOfPage: SITE + path, about: { '@type': 'Place', name: `${d.town}, Illinois` } },
      crumbsLd([['Signed deals', '/deals'], [`${d.name}, ${d.town}`, path]]),
    ],
  };
};
