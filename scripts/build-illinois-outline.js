// Pulls the Illinois outline out of the national state boundaries file so the
// homepage map can draw the state edge as one path. Run once after updating
// public/data/state_boundaries_cartographic.geojson.
import { readFileSync, writeFileSync } from 'node:fs';

const all = JSON.parse(readFileSync('public/data/state_boundaries_cartographic.geojson', 'utf8'));
const il = all.features.find((f) => f.properties.state_fips === '17');
if (!il) throw new Error('Illinois (FIPS 17) not found');
const round = (c) => (typeof c[0] === 'number' ? [+c[0].toFixed(4), +c[1].toFixed(4)] : c.map(round));
const out = { type: 'Feature', properties: { name: 'Illinois' }, geometry: { ...il.geometry, coordinates: round(il.geometry.coordinates) } };
writeFileSync('public/data/illinois_outline.geojson', JSON.stringify(out));
console.log('wrote public/data/illinois_outline.geojson');
