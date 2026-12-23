# Checkout, lead forms and the shareable chart

The site stays static. Payments go through Stripe Payment Links (Stripe hosts the
checkout, receipts and subscriptions). Requests from the lead forms go through
one small function, `api/lead.js`, which emails them to you. The site runs on
Cloudflare Workers (see `wrangler.jsonc`); `cloudflare/worker.js` calls that
function.

Nothing here breaks while it isn't set up:

- With no Stripe link set, a product's button opens the request form with that
  product picked.
- With no email key set, the request form opens the visitor's email app with the
  request already written. That is the mailto fallback.

## 1. Stripe: three products, three Payment Links (about 20 minutes)

Do this in **test mode** first (toggle at the top right of the dashboard), then
repeat in live mode.

1. **Product catalog > Add product**, three times:

   | Product | Price | Type |
   | --- | --- | --- |
   | Site screen | $2,500.00 | One-off |
   | Comparison memo | $1,500.00 | One-off |
   | Rules Watch | $300.00 | Recurring, monthly |

2. **Payment Links > New**, one per product. On each link:
   - **Custom fields** (Stripe allows up to 3):
     - Site screen: "Parcel address or PIN" (text, required), "What decision is this for?" (text, optional)
     - Comparison memo: "Places, or the draft, to compare" (text, required)
     - Rules Watch: "Places to watch (towns or counties)" (text, required)
   - Turn on **Collect customers' names** and **Collect business name**.
   - **After payment > Don't show confirmation page > Redirect customers to your website**:
     - Site screen: `https://www.prismsiting.com/?paid=site-screen`
     - Comparison memo: `https://www.prismsiting.com/?paid=memo`
     - Rules Watch: `https://www.prismsiting.com/?paid=rules-watch`

     The homepage reads `?paid=` and shows a "Payment received" note that says
     you'll email them to get started.
3. **Settings > Customer emails**: turn on receipts for successful payments.
4. **Settings > Billing > Customer portal**: turn it on, so Rules Watch
   subscribers can cancel or change cards without emailing you.
5. Test each link with card `4242 4242 4242 4242`, any future date, any CVC.

## 2. Put the links on the site

**Done December 22, 2026.** The three live links are in `src/home/offers.js`. Use
the variables below only to swap a link without a code change.

Cloudflare > Workers & Pages > prism-web > Settings > Build > Variables:

| Name | Production | Preview |
| --- | --- | --- |
| `VITE_STRIPE_LINK_SITE_SCREEN` | live link | test link |
| `VITE_STRIPE_LINK_MEMO` | live link | test link |
| `VITE_STRIPE_LINK_RULES_WATCH` | live link | test link |

`VITE_` variables are built into the page, so **retry the deployment** after adding them.
Payment Link URLs are public by design, so putting them in the page is safe.
Leave one unset to keep the live link from `offers.js`.

The maps need `VITE_MAPBOX_TOKEN` in the same place (the public `pk.` token from
mapbox.com). Without it the maps are blank and the rest of the site works.

## 3. Lead form email: Resend (about 15 minutes plus DNS time)

1. Create a Resend account and **Domains > Add domain**: `prismsiting.com`.
2. Add the DNS records Resend shows (SPF/MX on its `send` subdomain and a DKIM
   TXT record) wherever prismsiting.com's DNS lives, then click Verify.
3. **API Keys > Create**: sending access, limited to prismsiting.com.
4. Cloudflare > Workers & Pages > prism-web > Settings > Variables and Secrets.
   Only the key is needed there; the other two are already in `wrangler.jsonc`:

   | Name | Value |
   | --- | --- |
   | `RESEND_API_KEY` (type: Secret) | the key from step 3 |
   | `LEAD_FROM` | `PRISM Siting <leads@prismsiting.com>` |
   | `LEAD_TO` | `quentin@prismsiting.com` (optional, this is the default) |

5. Redeploy, then open `https://www.prismsiting.com/api/lead`. It should say
   `{"enabled":true}`. Send yourself a test request from the homepage.

Each request arrives with the subject "Topic: Name (Company)" and Reply-To set
to the person who asked, so you answer with one click.

## Links for outreach

- Subconsultant offer: `https://www.prismsiting.com/subconsultant` (also
  `/team` and `/alton`). All three redirect to `/#team`.
- Request form: `https://www.prismsiting.com/#request`
- Compare the deals: `https://www.prismsiting.com/#compare`

## The agreements on the homepage

Every deal value is in `src/home/deals.js`, and each one names the page it came
from. To add or change a citation, edit `CITES` in
`scripts/build-record-pages.py` and run it with the folders that hold the source
PDFs. The script stops if a quote isn't on the page it claims. Project Steel is
held back on purpose; its terms aren't in this repository.

## The shareable chart

`public/img/illinois-2026-timeline.png` is drawn from
`public/data/illinois-rules.csv`. After you edit the CSV, run:

```
npm run chart
```

That redraws the PNG and updates `src/home/timeline-chart.json`, which holds the
alt text and the "Chart as of" date shown under it. It needs Chrome or Edge
installed; set `CHROME_PATH` if it isn't found. The PNG is also the page's Open
Graph image, so links to prismsiting.com unfurl with the chart.
