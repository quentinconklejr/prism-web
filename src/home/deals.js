import { COUNTS, DOCS, HELD, PAGES } from '../deals/record';

// The four deals the homepage sets side by side, and the scroll scene. Values and
// page numbers match src/deals/record.js, which holds every deal.
export { HELD };
export const RECORD = COUNTS;

export const DEALS = [
  { key: 'cardinal', name: 'Project Cardinal', who: 'Pioneer Development', town: 'Yorkville', date: 'Mar 2026', status: 'Signed by the city. The developer signs when it takes title.' },
  { key: 'cyrus', name: 'CyrusOne CHI-11', who: 'C1 Yorkville, LLC', town: 'Yorkville', date: 'Jul 2026 amendment', status: 'Signed by both sides.' },
  { key: 'vector', name: 'Project Vector', who: 'JJK 343, LLC', town: 'DeKalb', date: 'Dec 2025', status: 'Signed by both sides.' },
  { key: 'meta', name: 'Meta DeKalb', who: 'Ventus Tech Services LLC', town: 'DeKalb', date: 'Apr 2020', status: 'Signed by both sides.' },
];

export const ROWS = [
  {
    key: 'money',
    label: 'Money to the city',
    cells: {
      cardinal: { v: '$51,000,000', t: 'Four payments, starting when the developer closes on the land.', cite: 'cardinal-total' },
      cyrus: { v: '$15,000,000', t: 'One payment, due at the first building permit.', cite: 'cyrus-pay' },
      vector: { v: 'None found', t: 'No dollar payment to the city on pages 4 to 23, the body of the agreement.' },
      meta: { v: '$125,000 a year', t: 'The minimum electricity tax. The company covers any shortfall.', cite: 'meta-pay' },
    },
  },
  {
    key: 'tax',
    label: 'City electricity tax',
    cells: {
      cardinal: { v: 'Paid on fuel cells too', t: 'Power made on site pays the city what the tax would have been.', cite: 'cardinal-power' },
      cyrus: { v: 'Rebate cancelled', t: 'The 2024 deal gave back 50% to 60% of the tax. The 2026 amendment deleted that.', cite: 'cyrus-tax' },
      vector: { v: 'Half waived, 20 years', t: 'No yearly minimum is stated.', cite: 'vector-tax' },
      meta: { v: '$0.00045 per kWh', t: 'A reduced rate for 20 years, with the yearly minimum above.', cite: 'meta-pay' },
    },
  },
  {
    key: 'water',
    label: 'Water',
    cells: {
      cardinal: { v: '42,000 gallons a day', t: 'Average use. Going over costs two times the water rate.', cite: 'cardinal-water' },
      cyrus: { v: '40,000 gallons a day', t: 'Average use, down from 500,000 in 2024. Going over costs two times the water rate.', cite: 'cyrus-water' },
      vector: { v: 'Not on file', t: 'The agreement points to a separate water and sewer agreement that we don’t have.' },
      meta: { v: '200,000 gallons a day', t: 'Reserved for each tier. The water agreement was amended in Oct 2020 and we don’t have that amendment.', cite: 'meta-water' },
    },
  },
  {
    key: 'rules',
    label: 'Later rules',
    cells: {
      cardinal: { v: 'No data center rules', t: 'The city agrees not to impose new fees or requirements that single out data centers.', cite: 'cardinal-rules' },
      cyrus: { v: 'Zoning is frozen', t: 'No stricter zoning change applies to the site during the agreement.', cite: 'cyrus-freeze' },
      vector: { v: 'Three-part test', t: 'A later pause applies only if it answers an immediate threat to health and safety, covers the whole city and leaves vested rights alone.', cite: 'vector-rules' },
      meta: { v: 'Two-part test', t: 'A later pause applies only if it’s needed for public health and safety and covers the whole city.', cite: 'meta-rules' },
    },
  },
  {
    key: 'clock',
    label: 'Clock',
    cells: {
      cardinal: { v: 'Dec 31, 2027', t: 'Without a closing notice by then, the annexation agreement is void unless the council extends it.', cite: 'cardinal-deadline' },
      cyrus: { v: 'Nov 30, 2027', t: 'The city’s deadline for the Faxon and Beecher road work. The rail crossing has one more year.', cite: 'cyrus-deadline' },
      vector: { v: 'No duty to build', t: 'The company can build or not build during the 20-year term.', cite: 'vector-build' },
      meta: { v: 'No duty to build', t: 'The company can build or not build during the 20-year term.', cite: 'meta-build' },
    },
  },
];

export function citation(key) {
  const p = PAGES[key];
  if (!p) return null;
  const id = p.img.replace('/record/', '').replace(/-p\d+\.webp$/, '');
  return { key, ...p, doc: DOCS[id] };
}

// Every citation in reading order, so the page sheet can step through them.
export const CITED = ROWS.flatMap((r) => DEALS
  .map((d) => ({ row: r, deal: d, cell: r.cells[d.key] }))
  .filter((c) => c.cell.cite)
  .map((c) => ({ id: `${c.row.key}-${c.deal.key}`, ...c })));

// The scroll scene: Project Cardinal, Ordinance 2026-23, pages 5 and 6.
export const SCENE = [
  { key: 'total', page: 5, section: 'Section 2.2', amount: 51, label: 'Developer pays the city', text: 'Project Cardinal, Yorkville. Some published reports have this money going the other way. The page settles it.', cites: ['cardinal-total'] },
  { key: 'pay1', page: 6, section: 'Section 2.2.1', amount: 15, label: 'Paid by the land closing', text: 'The first $15 million is due when the developer closes on the property and the agreements are recorded.', cites: ['cardinal-pay1'] },
  { key: 'pay2', page: 6, section: 'Section 2.2.2', amount: 26, label: 'Paid by phase 1', text: '$11 million more before the first phase 1 building permit, or a year after closing.', cites: ['cardinal-pay2'] },
  { key: 'pay3', page: 6, section: 'Section 2.2.3', amount: 38, label: 'Paid by phase 2', text: '$12 million more before the first phase 2 building permit, or two years after closing.', cites: ['cardinal-pay3'] },
  { key: 'pay4', page: 6, section: 'Section 2.2.4', amount: 51, label: 'Paid by phase 3', text: '$13 million more before the first phase 3 building permit, or three years after closing.', cites: ['cardinal-pay4'] },
  { key: 'surety', page: 6, section: 'Section 2.4', amount: 51, label: 'Backed by a bond or letter of credit', text: 'If a payment is five business days late, the city can draw on it.', cites: ['cardinal-surety'] },
  { key: 'status', page: 6, section: 'Where it stands', amount: 51, label: 'Owed only once the deal closes', text: 'The city has signed. Under Ordinance 2026-45 the developer signs when it takes title to the land. The deadline for its closing notice is December 31, 2027.', cites: [] },
];
export const PAYMENTS = [15, 11, 12, 13];
