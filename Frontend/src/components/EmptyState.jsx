export default function EmptyState({ title = "Waiting for a financial insight" }) {
  return (
    <div className="flex min-h-[520px] items-center justify-center">
      <div className="card w-full max-w-md p-6">
        <div className="mb-5 grid grid-cols-3 gap-2">
          <div className="h-24 rounded border border-app-border bg-cyan-400/10" />
          <div className="h-24 rounded border border-app-border bg-emerald-400/10" />
          <div className="h-24 rounded border border-app-border bg-blue-400/10" />
        </div>
        <h3 className="text-lg font-semibold text-white">{title}</h3>
        <p className="mt-2 text-sm leading-6 text-app-muted">
          Send a request to populate this panel with allocation, growth, quote,
          or rebalance data.
        </p>
      </div>
    </div>
  );
}
