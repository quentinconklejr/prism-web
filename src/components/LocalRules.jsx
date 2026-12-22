import { useEffect, useState } from 'react';
import { countyKey, loadRules, statusInfo } from '../illinois/rules';

let cache = null;

// For an Illinois county, what the rules tracker has on data centers there.
// It is context beside the reactor score and never changes the score.
export default function LocalRules({ geoid, county }) {
  const inIllinois = geoid?.startsWith('17');
  const [rules, setRules] = useState(cache);

  useEffect(() => {
    if (!inIllinois || cache) return;
    loadRules().then((r) => { cache = r; setRules(r); }).catch(() => {});
  }, [inIllinois]);

  if (!inIllinois || !rules) return null;
  const here = rules.filter((r) => r.countyKey === countyKey(county));

  return (
    <section className="local-rules" aria-label="Data center rules here">
      <h3>Data center rules here</h3>
      {here.length ? (
        <ul>
          {here.map((r) => (
            <li key={r.id}>
              <span className="dot" style={{ background: statusInfo(r.status).color }} aria-hidden="true" />
              <span>
                <strong>{r.jurisdiction}: {statusInfo(r.status).label.toLowerCase()}.</strong> {r.action}.
                {r.nuclear && <> {r.status === 'rules_adopted' ? 'Rule' : 'Draft rule'} on nuclear power at data centers: {r.nuclear[0].toLowerCase() + r.nuclear.slice(1)}.</>}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p>No pause or data center rule on our tracker for this county.</p>
      )}
      <a href="/illinois">Open the Illinois tracker</a>
    </section>
  );
}
