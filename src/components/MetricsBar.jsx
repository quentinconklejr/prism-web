export default function MetricsBar({ activeRows, totalRows, reactorMode, scoreCol, rankMax }) {
  const count = activeRows.length;
  const paretoCount = activeRows.filter((r) => r.on_nsga2_pareto).length;
  const topScore = count > 0
    ? Math.max(...activeRows.map((r) => r[scoreCol] ?? -Infinity))
    : null;
  const bestRank = reactorMode === 'LWR' && count > 0
    ? Math.min(...activeRows.map((r) => r.rank ?? Infinity))
    : null;

  return (
    <div className="metrics grid grid-cols-2 xl:grid-cols-4 border-b border-slate-200 bg-white shrink-0">
      <MetricCard
        label="Counties shown"
        value={count.toLocaleString()}
        sub={`of ${totalRows.toLocaleString()} scored`}
      />
      {reactorMode === 'LWR' ? (
        <>
          <MetricCard
            label="Pareto-optimal"
            value={paretoCount.toLocaleString()}
            sub="non-dominated across 6 criteria"
            accent
          />
          <MetricCard
            label="Top MCDA score"
            value={topScore != null && isFinite(topScore) ? topScore.toFixed(3) : 'n/a'}
            sub="best visible score"
          />
          <MetricCard
            label="Highest ranked"
            value={bestRank != null && isFinite(bestRank) ? `#${bestRank}` : 'n/a'}
            sub="national rank"
          />
        </>
      ) : (
        <>
          <MetricCard
            label="Reactor mode"
            value={reactorMode.includes('NuScale') ? 'NuScale VOYGR' : 'General SMR'}
            sub="active SMR profile"
            accent
          />
          <MetricCard
            label="Top SMR score"
            value={topScore != null && isFinite(topScore) ? topScore.toFixed(3) : 'n/a'}
            sub="best visible score"
          />
          <MetricCard
            label="Qualifying sites"
            value={count.toLocaleString()}
            sub="meet mode criteria"
          />
        </>
      )}
    </div>
  );
}

function MetricCard({ label, value, sub, accent }) {
  return (
    <div className="min-w-0 px-4 sm:px-5 py-2.5 sm:py-3.5 [@media(max-height:800px)]:py-2">
      <div className="text-[12px] sm:text-[12px] font-semibold text-slate-500 mb-0.5 sm:mb-1 truncate">
        {label}
      </div>
      <div className={`font-bold leading-none truncate text-[19px] sm:text-[22px] xl:text-[26px] [@media(max-height:800px)]:text-[19px] ${
        accent ? 'text-blue-700' : 'text-slate-800'
      }`}>
        {value}
      </div>
      {sub && (
        <div className="text-[12px] sm:text-[12px] text-slate-500 mt-0.5 sm:mt-1 leading-tight truncate [@media(max-height:760px)]:hidden">
          {sub}
        </div>
      )}
    </div>
  );
}
