const formatMoney = (value, currency) =>
  new Intl.NumberFormat("en-US", {
    style: currency ? "currency" : "decimal",
    currency: currency || undefined,
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

export default function StockCard({ data }) {
  const change = Number(data.change || 0);
  const positive = change >= 0;
  const changeClass = positive ? "text-emerald-300" : "text-red-300";

  return (
    <div className="space-y-4">
      <section className="card p-5">
        <p className="label">Stock quote</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h3 className="text-3xl font-semibold text-white">{data.ticker}</h3>
            <p className="mt-1 text-sm text-app-muted">{data.name || "Listed security"}</p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-semibold text-white">
              {formatMoney(data.price, data.currency)}
            </p>
            <p className={`mt-1 text-sm font-medium ${changeClass}`}>
              {positive ? "+" : ""}
              {formatMoney(data.change)} ({positive ? "+" : ""}
              {data.change_percent}%)
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <div className="metric">
          <p className="label">Previous close</p>
          <p className="mt-2 text-xl font-semibold text-white">
            {formatMoney(data.previous_close, data.currency)}
          </p>
        </div>
        <div className="metric">
          <p className="label">Currency</p>
          <p className="mt-2 text-xl font-semibold text-white">
            {data.currency || "-"}
          </p>
        </div>
      </section>
    </div>
  );
}
