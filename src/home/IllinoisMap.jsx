import { forwardRef, useMemo } from 'react';
import { geoConicConformal, geoPath } from 'd3-geo';
import { countyKey } from '../illinois/rules';

const W = 560;
const H = 900;

// Illinois is laid out on the Public Land Survey grid: 6-mile townships, and
// most county lines follow it. Drawing that grid inside the state is the map's
// texture. Six miles is about 0.0869 degrees of latitude, and about 0.113
// degrees of longitude at Illinois' latitude.
function townshipGrid(bounds) {
  const [[x0, y0], [x1, y1]] = bounds;
  const lines = [];
  for (let lat = Math.floor(y0); lat <= y1 + 0.1; lat += 0.0869) {
    lines.push([[x0 - 0.2, lat], [x1 + 0.2, lat]]);
  }
  for (let lon = Math.floor(x0); lon <= x1 + 0.2; lon += 0.1128) {
    lines.push([[lon, y0 - 0.2], [lon, y1 + 0.2]]);
  }
  return { type: 'MultiLineString', coordinates: lines };
}

const IllinoisMap = forwardRef(function IllinoisMap(
  { outline, counties, rows, id, label, className = '' },
  ref,
) {
  const geo = useMemo(() => {
    const projection = geoConicConformal()
      .parallels([37.5, 42])
      .rotate([89.3, 0])
      .fitExtent([[16, 16], [W - 16, H - 16]], outline);
    const path = geoPath(projection);
    const lonlat = [[-91.6, 36.9], [-87.4, 42.6]];

    const countyByKey = new Map(
      counties.features.map((f) => [countyKey(f.properties.NAME), f]),
    );

    const countyPlaces = [];
    const cityPlaces = [];
    rows.forEach((r) => {
      if (r.isCounty) {
        const f = countyByKey.get(r.countyKey);
        if (f) countyPlaces.push({ r, d: path(f) });
        return;
      }
      let xy = null;
      if (r.lat != null && r.lon != null) xy = projection([r.lon, r.lat]);
      else {
        const f = countyByKey.get(r.countyKey);
        if (f) xy = path.centroid(f);
      }
      if (xy) cityPlaces.push({ r, x: xy[0], y: xy[1] });
    });

    return {
      outline: path(outline),
      grid: path(townshipGrid(lonlat)),
      counties: counties.features.map((f) => ({ key: f.properties.GEOID, d: path(f) })),
      countyPlaces,
      cityPlaces,
    };
  }, [outline, counties, rows]);

  const clipId = `il-clip-${id}`;

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${W} ${H}`}
      className={`il-map ${className}`}
      role="img"
      aria-label={label}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={geo.outline} />
        </clipPath>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        <path d={geo.grid} className="il-grid" />
      </g>

      <g className="il-counties">
        {geo.counties.map((c) => <path key={c.key} d={c.d} />)}
      </g>

      <g className="il-county-places">
        {geo.countyPlaces.map(({ r, d }) => (
          <path
            key={r.id}
            d={d}
            className={`place st-${r.status}`}
            data-t={r.t ?? ''}
            data-id={r.id}
          />
        ))}
      </g>

      <path d={geo.outline} className="il-outline" pathLength="1" />

      <g className="il-city-places">
        {geo.cityPlaces.map(({ r, x, y }) => (
          <g
            key={r.id}
            className={`place city st-${r.status}`}
            data-t={r.t ?? ''}
            data-id={r.id}
            transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}
          >
            <circle className="ring" r="11" />
            <circle className="dot" r="5" />
          </g>
        ))}
      </g>
    </svg>
  );
});

export default IllinoisMap;
