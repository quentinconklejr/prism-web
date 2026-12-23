import TAX from '../../public/data/illinois-state-tax-deals.json' with { type: 'json' };
import { CHECKED, DEALS, usd } from '../deals/record';
import { Ask, Cite, crumbsLd, longDate, SITE, Shell } from './Shell';

const ilga = (type, n) => `https://www.ilga.gov/Legislation/BillStatus?DocNum=${n}&GAID=18&DocTypeID=${type}&SessionID=114`;

export const BILLS = [
  { name: 'Data Center Operating License Act', ids: [['HB', 5846]], who: 'Rep. Vella', filed: 'Dec 2, 2026', does: 'Every data center would need a state license from the Secretary of State starting January 1, 2028. It limits home rule power over the same subject.', where: 'House Rules Committee, Dec 3, 2026' },
  { name: 'Data Center Moratorium Act', ids: [['HB', 5844], ['SB', 4247]], who: 'Rep. Faver Dias, Sen. Edly-Allen', filed: 'Dec 2, 2026', does: 'No new data center construction in the state until the Illinois Commerce Commission approves a separate electric rate for data centers.', where: 'Filed Dec 2, 2026' },
  { name: 'Data Center Energy Accountability Act', ids: [['HB', 5826]], who: 'Rep. Hoffman', filed: 'Nov 17, 2026', does: 'Starting in 2028, data centers would have to match their power use with clean energy, hour by hour, and report it.', where: 'Filed Nov 17, 2026' },
  { name: 'County and municipal siting standards', ids: [['SB', 4206], ['HB', 5818]], who: 'Sen. Hills, Rep. Davidsmeyer', filed: 'May 18 and Nov 17, 2026', does: 'Statewide standards for how counties and towns approve a data center site, including a 1.5-mile zone.', where: 'Senate version filed May 18, House version filed Nov 17, 2026' },
  { name: 'POWER Act', ids: [['SB', 4016], ['HB', 5513]], who: 'Sen. Villivalam, Rep. Gabel', filed: 'Early 2026', does: 'A wide bill on data center power, water and cost sharing.', where: 'Sent back to committee. Senate version May 22, 2026' },
  { name: 'Hearing and referendum bill', ids: [['HB', 5755]], who: 'Rep. Jed Davis', filed: 'May 5, 2026', does: 'A public hearing before a data center is approved, and a way for voters to force a referendum.', where: 'Filed May 5, 2026' },
  { name: 'Community benefit agreement bill', ids: [['SB', 4203]], who: 'Sen. Rezin', filed: 'May 13, 2026', does: 'A data center would need a community benefit agreement to get the state tax exemption.', where: 'Filed May 13, 2026' },
  { name: 'Senate Bill 1050', ids: [['SB', 1050]], who: 'Sen. Hills', filed: 'Amended in 2026', does: 'A data center amendment attached to an older bill.', where: 'Sent back to committee June 1, 2026' },
];

const LAWS = [
  { name: 'Cleaner backup generators', id: 'Public Act 104-0458', href: 'https://www.ilga.gov/Legislation/PublicActs/View/104-0458', text: 'In effect since June 1, 2026. State permits for diesel and gas backup generators at a data center require Tier 4 equipment when the permit is applied for six months or more after that date.' },
  { name: 'State tax break closed to new applicants', id: 'DCEO notice', href: 'https://dceo.illinois.gov/expandrelocate/incentives/datacenters.html', text: 'Under the governor’s June 5, 2026 directive, the state stopped processing applications for the data center incentive program on July 1, 2026. Deals already signed stay in place.' },
];

export function StateBills() {
  return (
    <Shell page="bills">
      <section className="phead on-ox" data-section-tone="dark">
        <div className="wrap phead-grid is-plain">
          <div>
            <h1>Illinois data center bills</h1>
            <p className="phead-lead">None of these has passed. The next General Assembly starts January 13, 2027, and any bill that hasn’t passed by then has to be filed again.</p>
          </div>
        </div>
      </section>
      <section className="psec" data-section-tone="light">
        <div className="wrap">
          <ul className="bills">
            {BILLS.map((b) => (
              <li key={b.name}>
                <div><h2>{b.name}</h2><p>{b.does}</p></div>
                <dl>
                  <div><dt>Bill</dt><dd>{b.ids.map(([t, n], i) => <span key={n}>{i ? ' and ' : ''}<a href={ilga(t, n)} target="_blank" rel="noreferrer">{t} {n}</a></span>)}</dd></div>
                  <div><dt>Sponsor</dt><dd>{b.who}</dd></div>
                  <div><dt>Where it is</dt><dd>{b.where}</dd></div>
                </dl>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="psec is-slate" data-section-tone="slate">
        <div className="wrap psec-grid">
          <h2>State rules already in force</h2>
          <ul className="doclist is-wide">
            {LAWS.map((l) => <li key={l.name}><strong>{l.name}</strong><span>{l.text}</span><a href={l.href} target="_blank" rel="noreferrer">{l.id}</a></li>)}
          </ul>
        </div>
        <div className="wrap"><Cite title="Illinois data center bills" path="/state-bills" checked={CHECKED} /></div>
      </section>
      <Ask title="Need to know what a bill would change?" topic="Comparison memo" need="I'd like a comparison of the state bills with local rules in:" label="Ask for a comparison" text="We compare the bill text with the local rules it would override or add to, line by line." />
    </Shell>
  );
}

export function StateTaxDeals() {
  const sum = (k) => TAX.reduce((n, r) => n + r[k], 0);
  const byTown = Object.entries(TAX.reduce((m, r) => { (m[r.town] ??= { n: 0, v: 0 }); m[r.town].n += 1; m[r.town].v += r.investment; return m; }, {})).sort((a, b) => b[1].v - a[1].v);
  const deal = (r) => DEALS.find((d) => r.deal === d.slug);
  return (
    <Shell page="tax">
      <section className="phead on-ox" data-section-tone="dark">
        <div className="wrap phead-grid is-plain">
          <div>
            <h1>State tax deals for data centers</h1>
            <p className="phead-lead">Every data center with a state tax agreement through 2025, from the state’s own annual report. New applications stopped on July 1, 2026.</p>
          </div>
          <dl className="bignums">
            <div><dt>${(sum('investment') / 1e9).toFixed(2)} billion</dt><dd>promised investment across {TAX.length} data centers</dd></div>
            <div><dt>${Math.round(sum('benefit') / 1e6)} million</dt><dd>estimated tax benefits, which the state figures at 6.25% of the promised investment</dd></div>
            <div><dt>{sum('jobs')}</dt><dd>new jobs promised</dd></div>
          </dl>
        </div>
      </section>
      <section className="psec" data-section-tone="light">
        <div className="wrap">
          <h2>By town</h2>
          <ul className="bars is-tight">
            {byTown.map(([t, x]) => <li key={t}><span><strong>{t}</strong><span>{x.n} data center{x.n > 1 ? 's' : ''}</span></span><span className="bar"><i style={{ width: `${(x.v / byTown[0][1].v) * 100}%` }} /></span><em>{usd(x.v)}</em></li>)}
          </ul>
        </div>
      </section>
      <section className="psec is-slate" data-section-tone="slate">
        <div className="wrap">
          <h2>All {TAX.length} agreements</h2>
          <div className="scroller" tabIndex={0} role="group" aria-label="Table of state tax agreements. Scroll sideways to see every column.">
            <table className="plain">
              <thead><tr><th scope="col">Company</th><th scope="col">Town</th><th scope="col">Year</th><th scope="col" className="num">Promised investment</th><th scope="col" className="num">Estimated tax benefit</th><th scope="col" className="num">Jobs</th><th scope="col">Underserved area</th></tr></thead>
              <tbody>{TAX.map((r) => <tr key={r.company + r.year + r.town}><th scope="row">{r.company}{deal(r) && <a href={`/deals/${r.deal}`}>Local agreement</a>}</th><td>{r.town}</td><td>{r.year}</td><td className="num">{usd(r.investment)}</td><td className="num">{usd(r.benefit)}</td><td className="num">{r.jobs}</td><td>{r.underserved ? 'Yes' : 'No'}</td></tr>)}</tbody>
              <tfoot><tr><th scope="row">Total</th><td>{byTown.length} towns</td><td /><td className="num">{usd(sum('investment'))}</td><td className="num">{usd(sum('benefit'))}</td><td className="num">{sum('jobs')}</td><td>{TAX.filter((r) => r.underserved).length} yes</td></tr></tfoot>
            </table>
          </div>
          <p className="fine">Source: <a href="https://dceo.illinois.gov/content/dam/soi/en/web/dceo/aboutdceo/reportsrequiredbystatute/2025-data-centers-annual-report.pdf#page=8" target="_blank" rel="noreferrer">Illinois Department of Commerce and Economic Opportunity, 2025 data centers annual report</a>, pages 8 and 9. We added the rows ourselves. Investment and jobs match the state’s totals. The benefit column adds to $1 more than the state prints because of rounding. Companies have 60 months to make the investment.</p>
          <Cite title="Illinois state tax deals for data centers" path="/state-tax-deals" checked={CHECKED} />
        </div>
      </section>
      <Ask title="Looking for the local side?" topic="Agreements sample" need="I'm looking for the local agreement behind a state tax deal in:" label="Get the sample" text="A state tax deal says nothing about what the town got. We read the local agreement and give you the page for every term." />
    </Shell>
  );
}

const LOG = [
  ['December 22, 2026', 'CyrusOne in Yorkville.', 'This site said the original 2024 agreement was not on file. It is in the city’s online records as Ordinances 2024-31 and 2024-33. We read both and added the water, tax and zoning terms.'],
  ['December 22, 2026', 'Christian County and Olney.', 'Both had pauses in effect that the tracker had missed. They bring the count to 43.'],
  ['December 22, 2026', 'Pause count.', 'We rechecked every entry against its source and added 17 pauses that our December 15 count had missed.'],
];

export function Method() {
  return (
    <Shell page="method">
      <section className="phead on-ox" data-section-tone="dark">
        <div className="wrap phead-grid is-plain"><div>
          <h1>How the record is kept</h1>
          <p className="phead-lead">What goes in, how it’s checked, what stays out, and every mistake we’ve fixed.</p>
        </div></div>
      </section>
      <section className="psec prose" data-section-tone="light">
        <div className="wrap psec-grid"><h2>Signed deals</h2><div>
          <p>We read the agreement itself: the ordinance, the resolution, the exhibits. Each term carries the PDF page it came from, and links to the official copy when the town posts one. News reports don’t supply terms. They appear only where we name them.</p>
          <p>Scanned pages are read by software first, and then we check each number against the picture of the page.</p>
          <p>Four labels say how final a deal is. “Signed by both sides” means we saw both signatures or the town’s signed copy. “Signed by the city” means the developer hasn’t signed. “Approved by the town” means the board or council voted for it and the posted copy isn’t fully signed. “Final vote not confirmed” means we haven’t found the minutes.</p>
        </div></div>
        <div className="wrap psec-grid"><h2>Local rules</h2><div>
          <p>An entry goes on the tracker when a county board, city council, village board or one of their committees acts on data centers. We look for the ordinance or the minutes first and use local news when the town hasn’t posted them. “Checked” is the last day someone here opened the source.</p>
          <p>Dates that start with “About” are worked out from the length of the pause. The town’s own count can differ by a few days.</p>
          <p>On December 22, 2026 we also searched the agendas of 2,923 council, board and planning meetings in 21 Illinois towns that post them on the same online system, going back to 2024.</p>
        </div></div>
        <div className="wrap psec-grid"><h2>What stays out</h2><div>
          <p>Rumors, proposals no public body has acted on, and any figure we can’t tie to a page. When a document is missing, the entry says so.</p>
        </div></div>
        <div className="wrap psec-grid"><h2>Neutrality</h2><div>
          <p>PRISM Siting takes no position on whether data centers should be built. We don’t lobby, and nobody can pay to change an entry. Private firms pay for research, and local governments use the record free.</p>
        </div></div>
      </section>
      <section className="psec is-slate" id="corrections" data-section-tone="slate">
        <div className="wrap psec-grid"><h2>Corrections</h2><div>
          <ul className="log">{LOG.map(([d, t, x]) => <li key={t}><time>{d}</time><p><strong>{t}</strong> {x}</p></li>)}</ul>
          <p>Found a mistake? Write to <a href="mailto:quentin@prismsiting.com?subject=Correction">quentin@prismsiting.com</a> with the page and the source. We fix it and list it here.</p>
        </div></div>
        <div className="wrap"><Cite title="How the record is kept" path="/method" checked={CHECKED} /></div>
      </section>
      <Ask title="Need something that isn’t here?" topic="Check a place" need="Please check:" label="Ask us to check" text="Name the town, the project or the document. If it’s public, we can usually find it." />
    </Shell>
  );
}

export function NotFound() {
  return (
    <Shell>
      <section className="phead on-ox" data-section-tone="dark">
        <div className="wrap phead-grid is-plain"><div>
          <h1>That page isn’t here</h1>
          <p className="phead-lead">The address may be mistyped, or the page may have moved. Try one of these.</p>
        </div></div>
      </section>
      <section className="psec" data-section-tone="light">
        <div className="wrap"><ul className="doclist">
          <li><a href="/deals">Signed deals</a><span>Every Illinois data center agreement on file, with page numbers.</span></li>
          <li><a href="/illinois">Illinois tracker</a><span>Every county, city and village with a pause or rules.</span></li>
          <li><a href="/">Homepage</a><span>What PRISM Siting does and how to reach us.</span></li>
        </ul></div>
      </section>
    </Shell>
  );
}

const basic = (path, title, description, name) => ({
  path, title: `${title} | PRISM Siting`, description, image: '/img/og.jpg', imageAlt: 'A page of a signed Illinois agreement with a clause highlighted.', lastmod: CHECKED,
  ld: [{ '@type': 'WebPage', name, description, url: SITE + path, dateModified: CHECKED, inLanguage: 'en-US', publisher: { '@type': 'Organization', name: 'PRISM Siting', url: SITE } }, crumbsLd([['PRISM Siting', '/'], [name, path]])],
});
export const META = {
  deals: (c) => ({ ...basic('/deals', 'Illinois data center agreements: what towns signed', `${c.deals} signed or approved data center agreements in ${c.towns} Illinois towns. Payments, taxes, water, later rules and deadlines, with page numbers and official documents.`, 'Illinois data center agreements') }),
  bills: basic('/state-bills', 'Illinois data center bills in the General Assembly', `Every Illinois data center bill we track, what it would do, who filed it and where it stands. Checked ${longDate(CHECKED)}.`, 'Illinois data center bills'),
  tax: basic('/state-tax-deals', 'Illinois state tax deals for data centers, all 34', 'All 34 Illinois data centers with a state tax agreement: company, town, promised investment, estimated tax benefit and jobs, from the state’s 2025 report.', 'State tax deals for data centers'),
  method: basic('/method', 'Method and corrections', 'How PRISM Siting reads and checks Illinois data center agreements and local rules, what stays out, and every correction.', 'Method and corrections'),
};
