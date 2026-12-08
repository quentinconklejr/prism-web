// Everything on the homepage comes from the same CSV the tracker uses, so a new
// row shows up in the hero counts, the scroll story and the calendar at once.
import { loadRules, looseDate, statusInfo, STATUSES } from '../illinois/rules';

export const OUTLINE_GEOJSON = '/data/illinois_outline.geojson';
export const COUNTIES_GEOJSON = '/data/illinois_counties.geojson';

const DAY = 86_400_000;

// "Jan 20, 2026" has a day; "May 2026", "About Jan 2027" and "Mid-April 2027"
// don't, so they are shown as written and never counted down to.
function isExact(text) {
  const t = String(text ?? '');
  if (/\b(about|around|mid|early|late|through|by|spring|summer|fall|autumn|winter)\b/i.test(t)) return false;
  return /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{1,2},?\s+\d{4}\b/i.test(t)
    || /\b\d{4}-\d{2}-\d{2}\b/.test(t);
}

export async function loadHomeData() {
  const [rows, outline, counties] = await Promise.all([
    loadRules(),
    fetch(OUTLINE_GEOJSON).then((r) => r.json()),
    fetch(COUNTIES_GEOJSON).then((r) => r.json()),
  ]);

  const counts = Object.fromEntries(Object.keys(STATUSES).map((s) => [s, 0]));
  rows.forEach((r) => { counts[r.status] = (counts[r.status] ?? 0) + 1; });

  // The oldest check, so one new row can't make the whole record look fresher than it is.
  const verified = rows.map((r) => r.last_verified).filter(Boolean).sort().at(0) ?? null;

  // Scroll story: each row appears on the date it first acted.
  const events = rows
    .map((r) => ({ ...r, t: looseDate(r.since), sinceExact: isExact(r.since) }))
    .filter((r) => r.t != null)
    .sort((a, b) => a.t - b.t);

  return { rows, outline, counties, counts, verified, events };
}

// The calendar: what each row says happens next, if that date is still ahead.
export function upcoming(rows, now = Date.now()) {
  return rows
    .map((r) => {
      const text = r.ends_or_next_step ?? '';
      const t = looseDate(text);
      if (t == null) return null;
      const exact = isExact(text);
      // A year with no month ("expected in 2027") can't be placed in a 30-day window.
      const yearOnly = !exact && !/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|spring|summer|fall|autumn|winter)/i.test(text);
      const d = new Date(t);
      // A month-only date counts as ahead until that month is over; a bare year until the year is over.
      const endOfPeriod = exact ? t + DAY
        : yearOnly ? Date.UTC(d.getUTCFullYear() + 1, 0, 1)
        : d.setUTCMonth(d.getUTCMonth() + 1);
      if (endOfPeriod < now) return null;
      const days = Math.ceil(((yearOnly ? endOfPeriod - DAY : t) - now) / DAY);
      return {
        id: r.id,
        place: r.jurisdiction,
        type: r.jurisdiction_type,
        county: r.county,
        status: r.status,
        statusLabel: statusInfo(r.status).label,
        what: r.status === 'pause_in_effect' ? 'Pause set to end' : 'Next step',
        text,
        t,
        exact,
        yearOnly,
        days,
        source: r.sources?.[0] ?? null,
      };
    })
    .filter(Boolean)
    .sort((a, b) => (a.yearOnly - b.yearOnly) || (a.t - b.t));
}

export function bucketOf(item) {
  if (item.yearOnly) return 'Later';
  if (item.days <= 30) return 'Next 30 days';
  if (item.days <= 60) return '31 to 60 days';
  if (item.days <= 90) return '61 to 90 days';
  return 'Later';
}

export const fmtDate = (t) => new Date(t).toLocaleDateString('en-US', {
  month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
});
export const fmtMonth = (t) => new Date(t).toLocaleDateString('en-US', {
  month: 'short', year: 'numeric', timeZone: 'UTC',
});
export const fmtIso = (s) => (s ? fmtDate(Date.parse(`${s}T00:00:00Z`)) : '');
