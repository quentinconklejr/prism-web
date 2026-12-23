// What we sell. The page order is set in Services.jsx.
//
// Checkout is Stripe Payment Links: no server code and no secret keys here.
// The live links are below. A build variable replaces one without a code change
// (see docs/CHECKOUT.md). If a product has no link, its button opens the request
// form with that product picked, so a buyer can still act without emailing first.

const env = import.meta.env;
const link = (v) => (/^https:\/\/\S+$/.test(String(v ?? '').trim()) ? String(v).trim() : null);

// Public Stripe Payment Links, live mode. Safe to publish: they only take payments.
const LIVE = {
  'site-screen': 'https://buy.stripe.com/6oU3cw3uadoEd6W3sY8EM02',
  memo: 'https://buy.stripe.com/4gM14o2q6ckAd6W5B68EM01',
  'rules-watch': 'https://buy.stripe.com/fZu7sM7Kq3O4aYO5B68EM00',
};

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
    cta: 'Order a site screen',
    topic: 'Site screen',
    stripe: link(env.VITE_STRIPE_LINK_SITE_SCREEN) ?? LIVE['site-screen'],
  },
  {
    key: 'memo',
    name: 'Comparison memo',
    deliverable: 'Illinois data center rules compared provision by provision, built around your question or your draft.',
    price: '$1,500',
    per: 'per memo, about a week',
    cta: 'Order a memo',
    topic: 'Comparison memo',
    stripe: link(env.VITE_STRIPE_LINK_MEMO) ?? LIVE.memo,
  },
  {
    key: 'rules-watch',
    name: 'Rules Watch',
    deliverable: 'An alert before each hearing, vote and pause end in the places you pick, with the source and what changed.',
    price: '$300',
    per: 'per month, about $10 a day',
    cta: 'Start Rules Watch',
    topic: 'Rules Watch',
    stripe: link(env.VITE_STRIPE_LINK_RULES_WATCH) ?? LIVE['rules-watch'],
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
  'Agreements sample',
  'Subconsultant one-pager',
  'Rules Watch',
  'Comparison memo',
  'Site screen',
  'Check a place',
  'Book a call',
];

// Any button can open the request form with a topic picked (and optionally a
// first line written). The form listens for this event.
export const REQUEST_EVENT = 'prism:request';
export function openRequest(topic, need) {
  window.dispatchEvent(new CustomEvent(REQUEST_EVENT, { detail: { topic, need } }));
}
