import { useEffect, useMemo, useState } from 'react';
import RulesMap from './RulesMap';
import RulesTable from './RulesTable';
import SignupForm from './SignupForm';
import SiteHeader from '../ui/SiteHeader';
import {
  COUNTIES_GEOJSON, centroid, countyKey, formatIsoDate,
  loadRules, locateCities, statusInfo, statusRank,
} from './rules';

export default function IllinoisPage() {
  const [rows, setRows] = useState(null);
  const [counties, setCounties] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([
      loadRules(),
      fetch(COUNTIES_GEOJSON).then((r) => {
        if (!r.ok) throw new Error(`Could not load county shapes (${r.status})`);
        return r.json();
      }),
    ])
      .then(([rs, geo]) => {
        setRows(rs);
        setCounties(geo.features.map((f) => ({
          geoid: f.properties.GEOID,
          name: f.properties.NAME,
          key: countyKey(f.properties.NAME),
          geometry: f.geometry,
          center: centroid(f.geometry),
        })));
      })
      .catch((e) => setError(String(e.message ?? e)));
  }, []);

  const cityLocations = useMemo(() => {
    if (!rows || !counties) return new Map();
    return locateCities(rows, new Map(counties.map((c) => [c.key, c])));
  }, [rows, counties]);

  const summary = useMemo(() => {
    if (!rows) return null;
    const counts = new Map();
    rows.forEach((r) => counts.set(r.status, (counts.get(r.status) ?? 0) + 1));
    const statuses = [...counts.keys()].sort((a, b) => statusRank(a) - statusRank(b));
    const verified = rows.map((r) => r.last_verified).filter(Boolean).sort().at(0);
    const unmatched = counties
      ? [...new Set(rows.filter((r) => !counties.some((c) => c.key === r.countyKey)).map((r) => r.county))]
      : [];
    return { counts, statuses, verified, unmatched };
  }, [rows, counties]);

  // Legend always shows the three headline statuses, plus anything else the
  // CSV actually uses.
  const legendStatuses = useMemo(() => {
    const base = ['pause_in_effect', 'rules_adopted', 'pause_proposed'];
    const extra = (summary?.statuses ?? []).filter((s) => !base.includes(s));
    return [...base, ...extra];
  }, [summary]);

  return (
    <div className="min-h-[100dvh] bg-[#e9ebef]">
      <SiteHeader page="illinois" />

      <section className="tracker-top" data-section-tone="dark" aria-labelledby="tracker-title">
        <div>
          <h1 id="tracker-title">Illinois data center rules</h1>
          <p>
            Every county, city and village we know of that has paused data centers or written rules
            for them, with the source beside each one.
            {summary?.verified && <> All entries checked since {formatIsoDate(summary.verified)}.</>}
          </p>
        </div>
        {summary && (
          <ul aria-label="Counts by status">
            {summary.statuses.map((s) => (
              <li key={s}><strong>{summary.counts.get(s)}</strong>{statusInfo(s).label}</li>
            ))}
          </ul>
        )}
      </section>

      <main className="tracker-main space-y-8">
        {error ? (
          <div className="bg-white border border-red-200  px-4 py-3 text-[15px]">
            <p className="font-semibold text-red-700">Couldn't load the Illinois data</p>
            <p className="text-slate-500">{error}</p>
          </div>
        ) : !rows || !counties ? (
          <div className="flex items-center justify-center gap-3 py-24 text-slate-500 text-sm">
            <div className="prism-spinner w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full" />
            Loading the tracker
          </div>
        ) : (
          <>
            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] items-start">
              <section aria-label="Map of Illinois by status" className="bg-white border border-slate-200  overflow-hidden">
                <div className="relative [height:clamp(420px,78svh,760px)]">
                  <RulesMap counties={counties} rows={rows} cityLocations={cityLocations} />
                  {/* Overlay from sm up; on a phone it would sit on top of northern Illinois. */}
                  <Legend statuses={legendStatuses} className="hidden sm:block absolute top-3 left-3 bg-white/95 border border-slate-200  px-2.5 py-2 pointer-events-none space-y-1" />
                </div>
                <Legend statuses={legendStatuses} className="sm:hidden flex flex-wrap gap-x-3 gap-y-1 px-3 py-2 border-t border-slate-200" />
              </section>

              <aside className="space-y-5">
                <SignupForm />
                <SiteScreenBox />
                <section aria-labelledby="nuclear-heading" className="bg-white border border-slate-200 p-5">
                  <h2 id="nuclear-heading" className="text-[16px] font-semibold text-slate-800 leading-snug">Looking at new nuclear?</h2>
                  <p className="mt-1 text-[15px] text-slate-600 leading-snug">
                    The nuclear map scores US counties for a new reactor on six criteria. Pick an Illinois
                    county there and it shows these rules too.
                  </p>
                  <a href="/nuclear" className="mt-3 inline-block text-[15px] font-medium text-slate-800 border border-slate-300 rounded-md px-3 py-1.5 hover:border-slate-800">
                    Open the nuclear map
                  </a>
                </section>
                <section className="bg-white border border-slate-200  p-4 text-[15px] text-slate-600 leading-snug space-y-2">
                  <h2 className="text-[16px] font-semibold text-slate-800">Reading the map</h2>
                  <p>
                    A shaded county means the <em>county board</em> acted. A dot is a city, village or town;
                    its pause covers that municipality, not the whole county.
                  </p>
                  <p>Tap or hover a county or dot for details. Every row links to its source below.</p>
                  {summary.unmatched.length > 0 && (
                    <p className="text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-2 py-1.5">
                      Not on the map (county name not recognized): {summary.unmatched.join(', ')}
                    </p>
                  )}
                </section>
              </aside>
            </div>

            <RulesTable rows={rows} />
          </>
        )}
      </main>

      <footer className="tracker-foot">
        <p>Compiled from the local news and government sources linked in each row. Research, not legal advice.</p>
        <a className="btn btn-primary" href="/#compare">Compare the signed deals</a>
      </footer>
    </div>
  );
}

// Pricing, checkout and the request form live on the homepage.
const SITE_SCREEN_HREF = '/#offers';

function SiteScreenBox() {
  return (
    <section aria-labelledby="site-screen-heading" className="bg-white p-5">
      <h2 id="site-screen-heading" className="text-[16px] font-semibold text-slate-800 leading-snug">
        Need to know if a specific site can host a data center?
      </h2>
      <p className="mt-1 text-[15px] text-slate-600 leading-snug">
        PRISM Siting screens individual parcels: the rules that apply, buildable acres after setbacks,
        and distance to power.
      </p>
      <a
        href={SITE_SCREEN_HREF}
        className="mt-3 inline-block text-[15px] font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md px-3 py-1.5"
      >
        Request a site screen
      </a>
    </section>
  );
}

function Legend({ statuses, className }) {
  return (
    <div className={`text-[11px] text-slate-600 ${className}`}>
      {statuses.map((s) => (
        <div key={s} className="flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-sm shrink-0 ring-1 ring-slate-900/15" style={{ background: statusInfo(s).color, opacity: 0.85 }} />
          <span>{statusInfo(s).label}</span>
        </div>
      ))}
      <div className="flex items-center gap-2 sm:pt-1 sm:mt-1 sm:border-t sm:border-slate-200">
        <span className="inline-block w-3 h-3 rounded-full shrink-0 bg-white border-[1.5px] border-slate-800" />
        <span>City, village or town</span>
      </div>
    </div>
  );
}
