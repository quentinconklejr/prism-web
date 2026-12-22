// Runs after `vite build` and `vite build --ssr src/pages/render.jsx --outDir .ssr`.
// Writes one HTML file per deal, per tracked place and per reference page, fills
// the homepage and tracker with real markup for search engines, and writes the
// sitemap. Nothing here is edited by hand: it all comes from the CSV and
// src/deals/record.js.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { render } from '../.ssr/render.js';

const SITE = 'https://www.prismsiting.com';
const read = (p) => readFileSync(p, 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');

const out = render({
  csv: read('public/data/illinois-rules.csv'),
  counties: JSON.parse(read('public/data/illinois_counties.geojson')),
  outline: JSON.parse(read('public/data/illinois_outline.geojson')),
});

const template = read('dist/pages/index.html');
const head = (p) => [
  `<title>${esc(p.title)}</title>`,
  `<meta name="description" content="${esc(p.description)}" />`,
  `<link rel="canonical" href="${SITE}${p.path}" />`,
  '<meta property="og:type" content="article" />',
  '<meta property="og:site_name" content="PRISM Siting" />',
  `<meta property="og:url" content="${SITE}${p.path}" />`,
  `<meta property="og:title" content="${esc(p.title.replace(' | PRISM Siting', ''))}" />`,
  `<meta property="og:description" content="${esc(p.description)}" />`,
  `<meta property="og:image" content="${SITE}${p.image}" />`,
  '<meta property="og:image:width" content="1200" />',
  '<meta property="og:image:height" content="630" />',
  `<meta property="og:image:alt" content="${esc(p.imageAlt)}" />`,
  '<meta name="twitter:card" content="summary_large_image" />',
  `<script type="application/ld+json">${json({ '@context': 'https://schema.org', '@graph': p.ld })}</script>`,
].join('\n    ');

const seen = new Set();
for (const p of out.pages) {
  if (seen.has(p.path)) throw new Error(`Two pages share ${p.path}`);
  seen.add(p.path);
  const file = join('dist', p.path, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, template.replace('<!--PAGE_HEAD-->', () => head(p)).replace('<!--PAGE_BODY-->', () => p.html));
}
// Vercel serves this for any address that doesn't exist.
writeFileSync('dist/404.html', template
  .replace('<!--PAGE_HEAD-->', '<title>Page not found | PRISM Siting</title>\n    <meta name="robots" content="noindex" />')
  .replace('<!--PAGE_BODY-->', () => out.missing));
rmSync('dist/pages', { recursive: true });

// The homepage and the tracker draw themselves in the browser. Their markup is
// also written here so a reader or crawler without scripts still gets the page.
const fill = (file, from, to) => {
  const s = read(file);
  if (!s.includes(from)) throw new Error(`${file} has no ${from}`);
  writeFileSync(file, s.replace(from, () => to));
};
fill('dist/index.html', '<div id="root"></div>', `<div id="root"><div class="pre">${out.home}</div></div>`);
fill('dist/illinois/index.html', '<div id="root"></div>', `<div id="root"></div>\n    ${out.directory}`);

const urls = [['/', out.checked], ['/illinois', out.checked], ['/nuclear', null], ...out.pages.map((p) => [p.path, p.lastmod])];
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([u, d]) => `  <url><loc>${SITE}${u}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`);
console.log(`${out.pages.length} pages written, ${urls.length} in the sitemap`);
