import { useEffect, useRef, useState } from 'react';
import { product, SUBCONSULTANT, EMAIL } from './offers';
import { RequestLink, reducedMotion, setMotion } from './shared';
import LeadForm from './LeadForm';
import SignupForm from './SignupForm';
import { Mark } from '../ui/SiteHeader';

const LIST = [
  {
    ...SUBCONSULTANT, id: 'team', topic: 'Subconsultant one-pager', cta: 'Get the one-pager',
    lead: 'For your next data center RFP',
    points: [
      'Named on your project team for local rules, agreements and the public record.',
      'Rules and community benefit terms compared with other Illinois towns, each with its source.',
      'Information-gap memos and draft requests for information on the application.',
      'A one-pager with scope, rate and bio, ready to paste into your proposal.',
    ],
  },
  {
    ...product('rules-watch'), lead: 'For the towns your clients care about',
    points: [
      'An email before each hearing, vote and pause end in the places you pick.',
      'The agenda, the draft rule when it’s posted, and what changed after the vote.',
    ],
  },
  {
    ...product('memo'), lead: 'For one client question',
    points: [
      'Illinois data center rules compared provision by provision, built around your draft or matter.',
      'A link to the source beside every line. Takes about a week.',
    ],
  },
  {
    ...product('site-screen'), lead: 'For one parcel',
    points: [
      'The local rules that apply to it.',
      'Buildable acres after setbacks, and distance to power.',
    ],
  },
];

export function Services() {
  const [open, setOpen] = useState('subconsultant');
  // A link to #team, or a redirect from /subconsultant, opens that row.
  useEffect(() => {
    const read = () => { if (window.location.hash === '#team') setOpen('subconsultant'); };
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  return (
    <section className="services" id="offers" data-section-tone="light" aria-labelledby="offers-title">
      <div className="wrap services-grid">
        <div className="services-head">
          <h2 id="offers-title">Hire us for the reading.</h2>
          <p className="lead">Your team negotiates. We find the page. Prices are posted, and nothing starts until you say so.</p>
        </div>
        <ul className="offers">
          {LIST.map((o) => {
            const on = open === o.key;
            return (
              <li key={o.key} id={o.id} className={on ? 'is-open' : undefined}>
                <h3>
                  <button type="button" aria-expanded={on} aria-controls={`offer-${o.key}`} onClick={() => setOpen(on ? null : o.key)}>
                    <span className="offer-name">{o.name}<small>{o.lead}</small></span>
                    <span className="offer-price">{o.price}<small>{o.per.replace(', about $10 a day', '').replace(', about a week', '')}</small></span>
                  </button>
                </h3>
                <div className="offer-body" id={`offer-${o.key}`} inert={!on}>
                  <div>
                    <ul>{o.points.map((x) => <li key={x}>{x}</li>)}</ul>
                    <p className="offer-cta">
                      {o.stripe && <a className="btn btn-primary" href={o.stripe}>{o.cta}</a>}
                      <RequestLink topic={o.topic} className={o.stripe ? 'btn btn-line' : 'btn btn-primary'}>{o.stripe ? 'Ask a question first' : o.cta}</RequestLink>
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

const RULES = [
  ['A page for every deal term.', 'If we can’t point to the page, it stays off the record.'],
  ['Gaps are labeled.', 'A missing document says “Not on file” until we have it.'],
  ['We stay neutral.', 'We don’t lobby and we don’t take sides on a project.'],
  ['Towns read free.', 'The Illinois tracker is open to every local government.'],
];

export function About() {
  return (
    <section className="about" id="about" data-section-tone="slate" aria-labelledby="about-title">
      <div className="wrap about-grid">
        <div>
          <h2 id="about-title">Who does the reading</h2>
          <p className="lead">
            Quentin Conkle Jr. runs PRISM Siting and studies at the University of Illinois
            Urbana-Champaign. He files the records requests, reads the agreements and checks each
            number against its page.
          </p>
          <p>
            His comparison brief on Illinois data center rules was shared with the Champaign County
            Data Center Activities Task Force.
          </p>
        </div>
        <ul className="house-rules">
          {RULES.map(([a, b]) => <li key={a}><h3>{a}</h3><p>{b}</p></li>)}
        </ul>
      </div>
    </section>
  );
}

export function Request() {
  return (
    <section className="request on-ox" id="request" data-section-tone="dark" aria-labelledby="request-title">
      <div className="wrap request-grid">
        <div>
          <h2 id="request-title">Tell us the deal you’re working on.</h2>
          <p className="lead">
            We’ll send terms from the record that bear on it, with page numbers. The sample is free
            and Quentin answers himself.
          </p>
          <p><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
        </div>
        <LeadForm id="req" listen companyLabel="Firm" submitLabel="Send it" />
      </div>
    </section>
  );
}

export function Footer() {
  const ref = useRef(null);
  return (
    <footer className="foot on-ox" data-section-tone="dark" ref={ref}>
      <div className="wrap foot-grid" id="brief">
        <div className="foot-sign">
          <h2>Illinois data center rules, once a week.</h2>
          <p>New pauses, votes and rule changes by email. Free.</p>
          <SignupForm />
        </div>
        <nav aria-label="Footer">
          <a href="/#compare">Compare deals</a>
          <a href="/illinois">Illinois tracker</a>
          <a href="/#offers">Services</a>
          <a href="/#about">About</a>
          <a href="/nuclear">Nuclear siting model</a>
        </nav>
      </div>
      <div className="wrap foot-end">
        <span className="wordmark"><Mark /><span>PRISM Siting</span></span>
        <p>Research, not legal advice. Illinois only.</p>
        <button type="button" className="motion-btn" onClick={() => setMotion(reducedMotion())}>{reducedMotion() ? 'Turn on motion' : 'Turn off motion'}</button>
      </div>
    </footer>
  );
}
