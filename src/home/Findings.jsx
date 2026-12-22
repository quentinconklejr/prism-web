import { COUNTS } from '../deals/record';

// Three things the whole record shows. The first two are computed from it.
export default function Findings() {
  const items = [
    { n: `$${(COUNTS.paid / 1e6).toFixed(0)} million`, t: `promised to ${COUNTS.payingTowns} Illinois towns in ${COUNTS.paying} agreements. Most of it is owed only if the project closes or gets built.`, href: '/deals', a: 'Payments by town' },
    { n: `${COUNTS.locked} of ${COUNTS.deals}`, t: 'agreements limit which rules the town can apply to the site later. Two keep the town’s rulebook open.', href: '/deals#all', a: 'Every deal side by side' },
    { n: '500,000 to 40,000', t: 'gallons of water a day. That’s how far CyrusOne’s Yorkville allocation dropped when it switched to closed loop cooling.', href: '/deals/cyrusone-yorkville', a: 'Read the CyrusOne deal' },
  ];
  return (
    <section className="findings" data-section-tone="light" aria-labelledby="findings-title">
      <div className="wrap">
        <h2 id="findings-title">What the record shows</h2>
        <ul>
          {items.map((x) => <li key={x.n}><strong>{x.n}</strong><p>{x.t}</p><a href={x.href}>{x.a}</a></li>)}
        </ul>
      </div>
    </section>
  );
}
