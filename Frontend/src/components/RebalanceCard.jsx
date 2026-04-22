const formatPercent = (value) => `${Number(value || 0).toFixed(2)}%`;

const titleCase = (value) =>
  String(value || "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

const actionStyles = {
  reduce: "border-red-400/20 bg-red-400/10 text-red-200",
  increase: "border-emerald-400/20 bg-emerald-400/10 text-emerald-200",
  hold: "border-slate-400/20 bg-slate-400/10 text-slate-200",
};

export default function RebalanceCard({ data }) {
  const assets = Array.from(
    new Set([
      ...Object.keys(data.current || {}),
      ...Object.keys(data.target || {}),
      ...Object.keys(data.drift || {}),
    ])
  ).sort();

  return (
    <div className="space-y-4">
      <section className="card p-5">
        <p className="label">Rebalance</p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-2xl font-semibold text-white">
            {titleCase(data.risk)} risk target
          </h3>
          <span className="rounded border border-cyan-400/25 bg-cyan-400/10 px-3 py-2 text-sm text-cyan-100">
            {data.actions?.length || 0} actions
          </span>
        </div>
        {data.summary ? (
          <p className="mt-4 text-sm leading-6 text-slate-300">{data.summary}</p>
        ) : null}
      </section>

      <section className="card overflow-hidden">
        <div className="grid grid-cols-4 border-b border-app-border px-4 py-3 text-xs font-medium uppercase tracking-normal text-app-muted">
          <span>Asset</span>
          <span className="text-right">Current</span>
          <span className="text-right">Target</span>
          <span className="text-right">Drift</span>
        </div>
        <div className="divide-y divide-app-border">
          {assets.map((asset) => {
            const drift = Number(data.drift?.[asset] || 0);
            return (
              <div key={asset} className="grid grid-cols-4 px-4 py-3 text-sm">
                <span className="font-medium text-slate-200">{titleCase(asset)}</span>
                <span className="text-right text-app-muted">
                  {formatPercent(data.current?.[asset])}
                </span>
                <span className="text-right text-app-muted">
                  {formatPercent(data.target?.[asset])}
                </span>
                <span
                  className={`text-right font-medium ${
                    drift > 0
                      ? "text-red-300"
                      : drift < 0
                        ? "text-emerald-300"
                        : "text-slate-300"
                  }`}
                >
                  {drift > 0 ? "+" : ""}
                  {formatPercent(drift)}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {data.actions?.length ? (
        <section className="card p-5">
          <p className="label">Actions</p>
          <div className="mt-3 space-y-2">
            {data.actions.map((item) => (
              <div
                key={`${item.asset}-${item.action}`}
                className={`flex items-center justify-between gap-3 rounded border px-3 py-2 text-sm ${
                  actionStyles[item.action] || actionStyles.hold
                }`}
              >
                <span className="font-medium">
                  {titleCase(item.action)} {titleCase(item.asset)}
                </span>
                <span>{formatPercent(item.by_percent)}</span>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {data.risk_note ? (
        <section className="card p-5">
          <p className="label">Risk note</p>
          <p className="mt-3 text-sm leading-6 text-app-muted">{data.risk_note}</p>
        </section>
      ) : null}
    </div>
  );
}
