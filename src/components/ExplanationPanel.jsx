import { useEffect, useState } from 'react';

let cache = null;

export default function ExplanationPanel({ countyId }) {
  const [data, setData] = useState(cache);

  useEffect(() => {
    if (cache) return;
    fetch('/explanations.json')
      .then((r) => r.json())
      .then((d) => { cache = d; setData(d); })
      .catch(() => setData({}));
  }, []);

  if (!countyId) return null;
  if (!data) return null;

  const entry = data[countyId] ?? data[String(countyId)];
  if (!entry) return null;

  return (
    <div className="border border-slate-200 bg-slate-50 px-3 py-2.5">
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <h3 className="text-[14px] font-semibold text-slate-700">
          {entry.name}, {entry.state}
        </h3>
        <span className="shrink-0 text-[12px] text-slate-500">Rank {entry.rank}</span>
      </div>

      <p className="text-[14px] leading-relaxed text-slate-600">{entry.text}</p>

      <p className="mt-2 border-t border-slate-200 pt-2 text-[12px] leading-snug text-slate-500">
        Plain-language summary generated from the factor scores below.
        Scores are computed by the siting model and are authoritative.
      </p>
    </div>
  );
}