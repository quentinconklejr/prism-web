import SiteHeader, { Mark } from '../ui/SiteHeader';
import { FootNav } from '../ui/FootNav';
import { EMAIL } from '../home/offers';

export const SITE = 'https://www.prismsiting.com';
export const longDate = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

export function Shell({ page, children }) {
  return (
    <div className="home page">
      <a href="#main" className="skip">Skip to the page</a>
      <SiteHeader page={page} />
      <main id="main">{children}</main>
      <Footer />
    </div>
  );
}

function Footer() {
  return (
    <footer className="foot on-ox" data-section-tone="dark">
      <div className="wrap foot-grid">
        <div className="foot-sign">
          <h2>Illinois data center rules, once a month.</h2>
          <p>The month’s new pauses, votes and rule changes by email. Free.</p>
          <form className="signup" noValidate>
            <label htmlFor="brief-email">Email</label>
            <div className="signup-row">
              <input id="brief-email" name="email" type="email" autoComplete="email" required placeholder="you@company.com" disabled />
              <input name="company" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
              <button type="submit" className="btn btn-primary" disabled>Sign up</button>
            </div>
            <p className="signup-note" role="status" />
          </form>
        </div>
        <FootNav />
      </div>
      <div className="wrap foot-end">
        <span className="wordmark"><Mark /><span>PRISM Siting</span></span>
        <p>Research, not legal advice. Illinois only.</p>
        <button type="button" className="motion-btn" data-motion-toggle>Turn off motion</button>
      </div>
    </footer>
  );
}

export function Crumbs({ items }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <ol>{items.map(([label, href]) => <li key={label}>{href ? <a href={href}>{label}</a> : <span aria-current="page">{label}</span>}</li>)}</ol>
    </nav>
  );
}

// A line anyone can paste into a memo, plus a way to tell us we got it wrong.
export function Cite({ title, path, checked }) {
  const line = `PRISM Siting, “${title},” checked ${longDate(checked)}, prismsiting.com${path}`;
  return (
    <div className="citebox">
      <h2>Cite this page</h2>
      <p className="cite-line">{line}</p>
      <p className="cite-actions">
        <button type="button" className="btn btn-line btn-sm" data-copy={line}>Copy</button>
        <a href={`mailto:${EMAIL}?subject=${encodeURIComponent(`Correction: ${title}`)}`}>Report a mistake</a>
        <a href="/method">How entries are checked</a>
      </p>
    </div>
  );
}

export function Ask({ title, text, topic, need, label }) {
  const q = new URLSearchParams({ topic, need });
  return (
    <section className="ask on-ox" data-section-tone="dark">
      <div className="wrap ask-grid">
        <div><h2>{title}</h2><p className="lead">{text}</p></div>
        <p><a className="btn btn-primary" href={`/?${q}#request`}>{label}</a></p>
      </div>
    </section>
  );
}

export const crumbsLd = (items) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, href], i) => ({ '@type': 'ListItem', position: i + 1, name, item: href ? SITE + href : undefined })),
});
