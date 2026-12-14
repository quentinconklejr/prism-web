// What we sell, in the order the price sheet shows it: highest price first, so
// the $300 subscription reads as the small step it is.
//
// Checkout is Stripe Payment Links: no server code and no secret keys here.
// Each link comes from a Vercel environment variable (see docs/CHECKOUT.md).
// Until a link is set, the button opens the request form with that product
// picked, so a buyer can still act without emailing first.

const env = import.meta.env;
const link = (v) => (/^https:\/\/\S+$/.test(String(v ?? '').trim()) ? String(v).trim() : null);

export const EMAIL = 'quentin@prismsiting.com';
export const mailto = (subject, body) =>
  `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ''}`;

export const PRODUCTS = [
  {
    key: 'site-screen',
    name: 'Site screen',
    deliverable: 'One parcel: the local rules that apply, buildable acres after setbacks, and distance to power.',
    price: '$2,500',
    per: 'per site',
    cta: 'Request a site screen',
    topic: 'Site screen',
    stripe: link(env.VITE_STRIPE_LINK_SITE_SCREEN),
  },
  {
    key: 'memo',
    name: 'Comparison memo',
    deliverable: 'Illinois data center rules compared provision by provision, built around your question or your draft.',
    price: '$1,500',
    per: 'per memo, about a week',
    cta: 'Request a memo',
    topic: 'Comparison memo',
    stripe: link(env.VITE_STRIPE_LINK_MEMO),
  },
  {
    key: 'rules-watch',
    name: 'Rules Watch',
    deliverable: 'An alert before each hearing, vote and pause end in the places you pick, with the source and what changed.',
    price: '$300',
    per: 'per month, about $10 a day',
    cta: 'Start Rules Watch',
    topic: 'Rules Watch',
    stripe: link(env.VITE_STRIPE_LINK_RULES_WATCH),
  },
];

export const SUBCONSULTANT = {
  key: 'subconsultant',
  name: 'Subconsultant work',
  deliverable: 'The records and data workstream on your bid for an Illinois city or county data center review.',
  price: '$100',
  per: 'an hour, capped per RFP',
  cta: 'Add us to your team',
  href: '#team',
};

export const product = (key) => PRODUCTS.find((p) => p.key === key);

// Topics the request form offers. The API accepts any short string, so this
// list can change without touching api/lead.js.
export const TOPICS = [
  'Book a call',
  'Site screen',
  'Comparison memo',
  'Rules Watch',
  'Subconsultant one-pager',
  'Check a place',
  'Something else',
];

// Any button can open the request form with a topic picked (and optionally a
// first line written). The form listens for this event.
export const REQUEST_EVENT = 'prism:request';
export function openRequest(topic, need) {
  window.dispatchEvent(new CustomEvent(REQUEST_EVENT, { detail: { topic, need } }));
}
