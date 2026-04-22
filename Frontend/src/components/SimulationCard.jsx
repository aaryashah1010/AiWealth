import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const formatMoney = (value) =>
  new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const Metric = ({ label, value, accent }) => (
  <div className="metric">
    <p className="label">{label}</p>
    <p className={`mt-2 text-xl font-semibold ${accent || "text-white"}`}>
      {value}
    </p>
  </div>
);

export default function SimulationCard({ data }) {
  const series = data.series || [];
  const hasInvested = series.some((point) => point.invested !== undefined);

  return (
    <div className="space-y-4">
      <section className="card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="label">Simulation</p>
            <h3 className="mt-1 text-2xl font-semibold text-white">
              {data.years} year projection
            </h3>
          </div>
          <span className="rounded border border-app-border bg-slate-800 px-3 py-2 text-sm text-slate-200">
            {String(data.mode || "lump_sum").replace("_", " ")}
          </span>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <Metric
            label="Final value"
            value={formatMoney(data.final)}
            accent="text-cyan-200"
          />
          <Metric label="Invested" value={formatMoney(data.total_invested)} />
          <Metric
            label="Growth"
            value={formatMoney(data.growth)}
            accent={Number(data.growth) >= 0 ? "text-emerald-300" : "text-red-300"}
          />
          <Metric
            label="Rate / CAGR"
            value={`${data.rate ?? "-"}% / ${data.cagr_percent ?? "-"}%`}
          />
        </div>
      </section>

      <section className="card p-5">
        <p className="label">Growth chart</p>
        <div className="mt-4 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={series} margin={{ top: 12, right: 14, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="#263241" strokeDasharray="3 3" />
              <XAxis
                dataKey="year"
                stroke="#94A3B8"
                tick={{ fill: "#94A3B8", fontSize: 12 }}
                tickLine={false}
              />
              <YAxis
                stroke="#94A3B8"
                tick={{ fill: "#94A3B8", fontSize: 12 }}
                tickFormatter={(value) => `${Math.round(value / 1000)}k`}
                tickLine={false}
                width={52}
              />
              <Tooltip
                contentStyle={{
                  background: "#111827",
                  border: "1px solid #263241",
                  borderRadius: 8,
                  color: "#E5E7EB",
                }}
                formatter={(value) => formatMoney(value)}
                labelFormatter={(value) => `Year ${value}`}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#38BDF8"
                strokeWidth={2.5}
                dot={false}
                name="Value"
              />
              {hasInvested ? (
                <Line
                  type="monotone"
                  dataKey="invested"
                  stroke="#34D399"
                  strokeWidth={2}
                  dot={false}
                  name="Invested"
                />
              ) : null}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {data.assumptions?.length ? (
        <section className="card p-5">
          <p className="label">Assumptions</p>
          <ul className="mt-3 space-y-2 text-sm text-app-muted">
            {data.assumptions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
