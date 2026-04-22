const assetColors = {
  equity: "bg-cyan-400",
  bonds: "bg-emerald-400",
  crypto: "bg-blue-400",
  cash: "bg-slate-400",
};

const formatMoney = (value) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const titleCase = (value) =>
  String(value || "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

export default function PortfolioCard({ data }) {
  const allocation = data.allocation || {};
  const breakdown = data.breakdown || {};

  return (
    <div className="space-y-4">
      <section className="card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="label">Portfolio</p>
            <h3 className="mt-1 text-2xl font-semibold text-white">
              {titleCase(data.risk)} risk allocation
            </h3>
          </div>
          <div className="rounded border border-cyan-400/25 bg-cyan-400/10 px-3 py-2 text-sm text-cyan-100">
            Risk score {data.risk_score ?? "-"}
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="metric">
            <p className="label">Amount</p>
            <p className="mt-2 text-xl font-semibold text-white">
              {formatMoney(data.amount)}
            </p>
          </div>
          <div className="metric">
            <p className="label">Expected return</p>
            <p className="mt-2 text-xl font-semibold text-emerald-300">
              {data.expected_return_percent ?? "-"}%
            </p>
          </div>
          <div className="metric">
            <p className="label">Assets</p>
            <p className="mt-2 text-xl font-semibold text-white">
              {Object.keys(allocation).length}
            </p>
          </div>
        </div>
      </section>

      <section className="card p-5">
        <p className="label">Allocation</p>
        <div className="mt-4 space-y-4">
          {Object.entries(allocation).map(([asset, percent]) => (
            <div key={asset}>
              <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                <span className="font-medium text-slate-200">{titleCase(asset)}</span>
                <span className="text-app-muted">
                  {percent}% · {formatMoney(breakdown[asset])}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded bg-slate-800">
                <div
                  className={`h-full ${assetColors[asset] || "bg-cyan-400"}`}
                  style={{ width: `${Math.min(Number(percent), 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {data.rationale ? (
        <section className="card p-5">
          <p className="label">Rationale</p>
          <p className="mt-3 text-sm leading-6 text-slate-300">{data.rationale}</p>
        </section>
      ) : null}

      {data.assumptions?.length ? (
        <section className="card p-5">
          <p className="label">Assumptions</p>
          <ul className="mt-3 space-y-2 text-sm text-app-muted">
            {data.assumptions.slice(0, 4).map((item) => (
              <li key={item} className="break-words">
                {item}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
