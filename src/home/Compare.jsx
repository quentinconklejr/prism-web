import { useState } from 'react';
import { flushSync } from 'react-dom';
import { citation, DEALS, HELD, RECORD, ROWS } from './deals';
import { dealByKey } from '../deals/record';
import PageSheet from './PageSheet';
import { RequestLink, transition } from './shared';

export default function Compare({ open, setOpen }) {
  const [shown, setShown] = useState(() => DEALS.map((d) => d.key));
  const [solo, setSolo] = useState('cardinal'); // the one deal phones show at a time
  const deals = DEALS.filter((d) => shown.includes(d.key));

  const toggle = (key) => transition(() => flushSync(() => {
    setSolo(key);
    setShown((cur) => {
      if (!window.matchMedia('(min-width: 961px)').matches) return cur;
      if (!cur.includes(key)) return [...cur, key];
      return cur.length > 1 ? cur.filter((k) => k !== key) : cur;
    });
  }));

  return (
    <section className="compare" id="compare" data-section-tone="light" aria-labelledby="compare-title">
      <div className="wrap">
        <div className="compare-top">
          <h2 id="compare-title">Put the deals side by side.</h2>
          <p className="lead">
            Press a page number and the page opens with the clause marked. These four come from a
            record of {RECORD.deals} agreements in {RECORD.towns} Illinois towns. <a href="/deals">See them all</a>
          </p>
        </div>

        <div className="picker" role="group" aria-label="Deals shown">
          {DEALS.map((d) => (
            <button
              key={d.key} type="button" onClick={() => toggle(d.key)}
              aria-pressed={shown.includes(d.key)} data-solo={solo === d.key}
            >
              {d.name}
            </button>
          ))}
        </div>

        <div className="table-wrap">
          <table className="deals" style={{ '--cols': deals.length }}>
            <thead>
              <tr>
                <th scope="col"><span className="sr-only">Term</span></th>
                {deals.map((d) => (
                  <th key={d.key} scope="col" data-solo={solo === d.key} style={{ viewTransitionName: `head-${d.key}` }}>
                    <span className="deal-name"><a href={`/deals/${dealByKey(d.key).slug}`}>{d.name}</a></span>
                    <span className="deal-meta">{d.town}, {d.date}</span>
                    <span className="deal-meta">{d.who}</span>
                  </th>
                ))}
                <th scope="col" className="held-head">
                  <span className="deal-name">{HELD.name}</span>
                  <span className="deal-meta">{HELD.town}, Mar 2026</span>
                  <span className="deal-meta">{HELD.who}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r, i) => (
                <tr key={r.key}>
                  <th scope="row">{r.label}</th>
                  {deals.map((d) => {
                    const c = r.cells[d.key];
                    const p = c.cite && citation(c.cite);
                    return (
                      <td key={d.key} data-solo={solo === d.key} className={p ? undefined : 'is-bare'} style={{ viewTransitionName: `c-${r.key}-${d.key}` }}>
                        <strong>{c.v}</strong>
                        <span>{c.t}</span>
                        {p && (
                          <button type="button" className="cite" onClick={() => setOpen(`${r.key}-${d.key}`)} aria-label={`See page ${p.page} of ${p.doc.name} for ${d.name}, ${r.label}`}>
                            Page {p.page}
                          </button>
                        )}
                      </td>
                    );
                  })}
                  {i === 0 && (
                    <td rowSpan={ROWS.length} className="held on-ox">
                      <div className="held-in">
                      <strong>{HELD.terms} terms on file</strong>
                      <span>We send this one on request, with its page numbers.</span>
                      <RequestLink topic="Agreements sample" need="Please send the Project Steel (Prologis, Yorkville) terms." className="btn btn-primary btn-sm">Ask for Project Steel</RequestLink>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <ul className="signed" aria-label="Who has signed">
          {deals.map((d) => <li key={d.key} data-solo={solo === d.key}><strong>{d.name}.</strong> {d.status}</li>)}
        </ul>

        <div className="held-card on-ox">
          <h3>{HELD.name}, {HELD.who}</h3>
          <p>{HELD.terms} terms on file. We send this one on request, with its page numbers.</p>
          <RequestLink topic="Agreements sample" need="Please send the Project Steel (Prologis, Yorkville) terms." className="btn btn-primary">Ask for Project Steel</RequestLink>
        </div>
      </div>
      <PageSheet id={open} onChange={setOpen} onClose={() => setOpen(null)} />
    </section>
  );
}
