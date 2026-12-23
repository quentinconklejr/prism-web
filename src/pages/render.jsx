// Turns the data into finished HTML. scripts/build-pages.js calls this after
// `vite build` and writes the result into dist/.
import { renderToStaticMarkup } from 'react-dom/server';
import { centroid, parseRules } from '../illinois/rules';
import { COUNTS, DEALS } from '../deals/record';
import HomePage from '../home/HomePage';
import { DealPage, DealsIndex, dealMeta } from './Deals';
import { atlas, Directory, PlacePage, placeMeta } from './Places';
import { META, Method, NotFound, StateBills, StateTaxDeals } from './State';

export function render({ csv, counties, outline }) {
  const rows = parseRules(csv);
  const a = atlas(rows, counties, outline, centroid);
  const page = (el, meta) => ({ ...meta, html: renderToStaticMarkup(el) });
  return {
    pages: [
      page(<DealsIndex />, META.deals(COUNTS)),
      ...DEALS.map((d) => page(<DealPage deal={d} rows={rows} />, dealMeta(d))),
      ...rows.map((r) => page(<PlacePage row={r} atlas={a} />, placeMeta(r))),
      page(<StateBills />, META.bills),
      page(<StateTaxDeals />, META.tax),
      page(<Method />, META.method),
    ],
    missing: renderToStaticMarkup(<NotFound />),
    home: renderToStaticMarkup(<HomePage />),
    directory: renderToStaticMarkup(<Directory rows={rows} />),
    checked: rows.map((r) => r.last_verified).sort().at(-1),
    rows,
  };
}
