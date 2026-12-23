// npm run chart
//
// Draws the shareable "2026 in one chart" image from public/data/illinois-rules.csv:
//   public/img/illinois-2026-timeline.png   (2400x1260, for email, decks and Open Graph)
//   src/home/timeline-chart.json            (alt text and dates the homepage shows with it)
//
// The chart is SVG laid out here, then rendered to PNG by headless Chrome so the
// IBM Plex fonts match the site. Set CHROME_PATH if Chrome isn't found.
// Re-run after editing the CSV; the homepage says how old the image is.

import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync, existsSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { parseRules, looseDate, STATUSES } from '../src/illinois/rules.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const at = (...p) => join(root, ...p);

// Design tokens (DESIGN.md).
const C = {
  bg: '#0F1214', line: '#262C31', axis: '#4A535A', text: '#EDEFF1', muted: '#9BA4AC',
  amber: '#FFB020', teal: '#2CC9B0', other: '#7D8793',
};
const STATUS_FILL = {
  pause_in_effect: C.amber, rules_adopted: C.teal, pause_proposed: null, other_action: C.other,
};

const W = 1200;
const H = 630;
const X0 = 72;
const X1 = 1068;
const Y_BASE = 468;
const Y_TOP = 196;
const YEAR0 = Date.UTC(2026, 0, 1);
const YEAR1 = Date.UTC(2027, 0, 1);

// Four callouts, placed by hand in the empty space above the line (it only
// climbs to the right). ly is the label's baseline; 'start' labels run right
// from the point, 'end' labels finish at it.
const KEY_PLACES = {
  Godfrey: { text: 'Godfrey, the first pause', anchor: 'start', ly: 268 },
  Aurora: { text: 'Aurora adopts rules', anchor: 'start', ly: 322 },
  Chicago: { text: 'Chicago proposes a pause', anchor: 'end', ly: 208 },
  'McHenry County': { text: 'McHenry County pauses', anchor: 'end', ly: 160 },
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fmt = (t, opts) => new Date(t).toLocaleDateString('en-US', { timeZone: 'UTC', ...opts });
const fmtDay = (t) => fmt(t, { month: 'short', day: 'numeric' });
const fmtFull = (t) => fmt(t, { month: 'short', day: 'numeric', year: 'numeric' });
const isoT = (s) => Date.parse(`${s}T00:00:00Z`);
const hasDay = (s) => /\b[a-z]{3}[a-z]*\.?\s+\d{1,2},?\s+\d{4}\b/i.test(s);

const rows = parseRules(readFileSync(at('public/data/illinois-rules.csv'), 'utf8'));
const events = rows
  .map((r) => ({ ...r, t: looseDate(r.since), exact: hasDay(r.since ?? '') }))
  .filter((r) => r.t != null && r.t >= YEAR0 && r.t < YEAR1)
  .sort((a, b) => a.t - b.t);
if (!events.length) throw new Error('No 2026 rows in the CSV.');

const verified = rows.map((r) => r.last_verified).filter(Boolean).sort();
const checkedFrom = isoT(verified[0]);
const asOf = isoT(verified.at(-1));
const checkedText = checkedFrom === asOf ? fmtFull(asOf) : `${fmtFull(checkedFrom)} to ${fmtFull(asOf)}`;
const counts = Object.fromEntries(Object.keys(STATUSES).map((k) => [k, 0]));
rows.forEach((r) => { counts[r.status] = (counts[r.status] ?? 0) + 1; });

const N = events.length;
const yMax = Math.ceil(N / 10) * 10;
const x = (t) => X0 + ((t - YEAR0) / (YEAR1 - YEAR0)) * (X1 - X0);
const y = (n) => Y_BASE - (n / yMax) * (Y_BASE - Y_TOP);

/* ---------- Marks ---------- */

const pts = events.map((e, i) => ({ ...e, px: x(e.t), py: y(i + 1) }));
const xEnd = x(Math.min(Math.max(asOf, pts.at(-1).t), YEAR1));

let d = `M${X0},${y(0)}`;
pts.forEach((p, i) => { d += ` H${p.px.toFixed(1)} V${y(i + 1).toFixed(1)}`; });
d += ` H${xEnd.toFixed(1)}`;
const area = `${d} V${Y_BASE} H${X0} Z`;

const grid = [];
for (let n = 0; n <= yMax; n += 10) {
  grid.push(`<line x1="${X0}" x2="${X1}" y1="${y(n)}" y2="${y(n)}" stroke="${n ? C.line : C.axis}" stroke-width="1"/>`);
  grid.push(`<text x="${X0 - 12}" y="${y(n) + 4.5}" text-anchor="end" class="tick">${n}</text>`);
}
for (let m = 0; m < 12; m += 1) {
  const t = Date.UTC(2026, m, 1);
  grid.push(`<line x1="${x(t)}" x2="${x(t)}" y1="${Y_BASE}" y2="${Y_BASE + 6}" stroke="${C.axis}" stroke-width="1"/>`);
  grid.push(`<text x="${x(t) + 4}" y="${Y_BASE + 24}" class="tick">${fmt(t, { month: 'short' })}</text>`);
}

const dot = (cx, cy, status, r = 5.5) => {
  const fill = STATUS_FILL[status];
  return fill === undefined || fill === null
    ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${C.bg}" stroke="${status === 'pause_proposed' ? C.amber : C.other}" stroke-width="2"/>`
    : `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${C.bg}" stroke-width="2"/>`;
};
const dots = pts.map((p) => dot(p.px.toFixed(1), p.py.toFixed(1), p.status)).join('');

const labels = pts.filter((p) => KEY_PLACES[p.jurisdiction]).map((p) => {
  const { text, anchor, ly } = KEY_PLACES[p.jurisdiction];
  const date = p.exact ? fmtDay(p.t) : fmt(p.t, { month: 'short' });
  const tx = anchor === 'start' ? p.px - 6 : p.px + 6;
  return `<line x1="${p.px}" y1="${p.py - 9}" x2="${p.px}" y2="${ly + 7}" stroke="${C.axis}" stroke-width="1"/>`
    + `<text x="${tx}" y="${ly}" text-anchor="${anchor}" class="ann"><tspan class="ann-date">${esc(date)}</tspan><tspan dx="8">${esc(text)}</tspan></text>`;
}).join('');

const legendItems = Object.entries(STATUSES).map(([k, s]) => ({ k, label: s.label, n: counts[k] ?? 0 })).filter((i) => i.n);
let lx = X0;
const legend = legendItems.map((i) => {
  const g = `${dot(lx + 6, 540, i.k, 6)}<text x="${lx + 20}" y="545" class="legend">${esc(i.label)} <tspan class="legend-n">${i.n}</tspan></text>`;
  lx += 20 + (i.label.length + String(i.n).length + 1) * 8.1 + 30;
  return g;
}).join('');

const placesWord = N === 1 ? 'county, city or village' : 'counties, cities and villages';
const pausesNow = counts.pause_in_effect ?? 0;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<style>
  text { font-family: 'IBM Plex Sans', sans-serif; fill: ${C.muted}; }
  .title { font-size: 36px; font-weight: 600; fill: ${C.text}; letter-spacing: -0.5px; }
  .sub { font-size: 19px; }
  .sub b { font-weight: 500; fill: ${C.text}; }
  .tick { font-size: 13px; }
  .ann { font-size: 14.5px; fill: ${C.text}; font-weight: 500; }
  .ann-date { font-family: 'IBM Plex Mono', monospace; font-weight: 500; fill: ${C.muted}; font-size: 13.5px; }
  .end-n { font-family: 'IBM Plex Mono', monospace; font-size: 34px; font-weight: 500; fill: ${C.text}; }
  .end-l { font-size: 14px; }
  .legend { font-size: 14.5px; fill: ${C.text}; }
  .legend-n { font-family: 'IBM Plex Mono', monospace; fill: ${C.muted}; }
  .foot { font-size: 13px; }
  .brand { font-size: 17px; font-weight: 600; fill: ${C.text}; }
</style>
<rect width="${W}" height="${H}" fill="${C.bg}"/>
<text x="${X0}" y="66" class="title">Illinois hit pause on data centers in 2026</text>
<text x="${X0}" y="104" class="sub"><tspan font-weight="500" fill="${C.text}">${N} ${placesWord}</tspan> acted on data centers this year. <tspan font-weight="500" fill="${C.text}">${pausesNow} pauses</tspan> are in effect.</text>
<g transform="translate(${W - 72 - 150}, 42)">
  <g transform="scale(0.72)" fill="none" stroke="${C.text}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
    <polygon points="2,2 2,24 20,13"/><line x1="20" y1="13" x2="37" y2="4"/><line x1="20" y1="13" x2="37" y2="10" opacity=".75"/>
    <line x1="20" y1="13" x2="37" y2="16" opacity=".5"/><line x1="20" y1="13" x2="37" y2="22" stroke="${C.amber}"/>
  </g>
  <text x="36" y="16" class="brand">PRISM Siting</text>
</g>
${grid.join('\n')}
<path d="${area}" fill="${C.text}" fill-opacity="0.04"/>
<path d="${d}" fill="none" stroke="${C.text}" stroke-width="2" stroke-linejoin="round"/>
${dots}
${labels}
<text x="${xEnd + 14}" y="${y(N) + 11}" class="end-n">${N}</text>
<text x="${xEnd + 14}" y="${y(N) + 32}" class="end-l">places acted</text>
${legend}
<text x="${X0}" y="584" class="foot">Each point is one Illinois county, city or village, on the date it first acted. Points with only a month in the record sit on the 1st.</text>
<text x="${X0}" y="606" class="foot">Source: PRISM Siting tracker, prismsiting.com/illinois, with a source for every entry. Checked ${esc(checkedText)}. Research, not legal advice.</text>
</svg>`;

/* ---------- Alt text ---------- */

const keyText = pts.filter((p) => KEY_PLACES[p.jurisdiction] && p !== pts[0])
  .map((p) => `${KEY_PLACES[p.jurisdiction].text} (${p.exact ? fmtDay(p.t) : fmt(p.t, { month: 'long' })})`)
  .join('; ');
const first = pts[0];
const statusText = legendItems.map((i) => `${i.label.toLowerCase()}: ${i.n}`).join(', ');
const alt = `Step chart of Illinois local data center actions in 2026. The number of counties, cities and villages that have acted climbs from 1 in ${fmt(first.t, { month: 'long' })} (${first.jurisdiction}, ${fmtDay(first.t)}) to ${N} by ${fmt(asOf, { month: 'long' })}. Labeled: ${keyText}. Status today: ${statusText}. Source: PRISM Siting tracker, checked ${checkedText}.`;

/* ---------- Render ---------- */

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  ].filter(Boolean);
  const found = candidates.find((p) => existsSync(p));
  if (!found) throw new Error('Chrome not found. Set CHROME_PATH to a Chrome or Edge executable.');
  return found;
}

const font = (pkg, file) => readFileSync(at('node_modules/@fontsource', pkg, 'files', file)).toString('base64');
const face = (family, weight, data) =>
  `@font-face{font-family:'${family}';font-weight:${weight};font-style:normal;src:url(data:font/woff2;base64,${data}) format('woff2');}`;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
${face('IBM Plex Sans', 400, font('ibm-plex-sans', 'ibm-plex-sans-latin-400-normal.woff2'))}
${face('IBM Plex Sans', 500, font('ibm-plex-sans', 'ibm-plex-sans-latin-500-normal.woff2'))}
${face('IBM Plex Sans', 600, font('ibm-plex-sans', 'ibm-plex-sans-latin-600-normal.woff2'))}
${face('IBM Plex Mono', 500, font('ibm-plex-mono', 'ibm-plex-mono-latin-500-normal.woff2'))}
html,body{margin:0;background:${C.bg};} svg{display:block;}
</style></head><body>${svg}</body></html>`;

const work = mkdtempSync(join(tmpdir(), 'prism-chart-'));
const page = join(work, 'chart.html');
writeFileSync(page, html);
mkdirSync(at('public/img'), { recursive: true });
const png = at('public/img/illinois-2026-timeline.png');

try {
  execFileSync(findChrome(), [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
    `--user-data-dir=${join(work, 'profile')}`,
    '--force-device-scale-factor=2', `--window-size=${W},${H}`,
    '--virtual-time-budget=4000', '--default-background-color=0F1214FF',
    `--screenshot=${png}`, pathToFileURL(page).href,
  ], { stdio: 'pipe' });
} finally {
  rmSync(work, { recursive: true, force: true });
}
if (!existsSync(png) || statSync(png).size < 10_000) throw new Error('Chrome did not write the PNG.');

const meta = {
  src: '/img/illinois-2026-timeline.png',
  width: W,
  height: H,
  places: N,
  checkedFrom: verified[0],
  asOf: verified.at(-1),
  alt,
};
writeFileSync(at('src/home/timeline-chart.json'), `${JSON.stringify(meta, null, 2)}\n`);
console.log(`Wrote public/img/illinois-2026-timeline.png (${Math.round(statSync(png).size / 1024)} KB) and src/home/timeline-chart.json`);
console.log(`Alt: ${alt}`);
