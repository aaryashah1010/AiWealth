const titleCase = (value) =>
  String(value || "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

export default function ClarificationCard({ data, onSend, loading }) {
  const missing = data.missing || [];
  const examples = data.examples || [];

  return (
    <div className="space-y-4">
      <section className="card p-5">
        <p className="label">Clarification needed</p>
        <h3 className="mt-2 text-xl font-semibold leading-7 text-white">
          {data.question}
        </h3>

        {missing.length ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {missing.map((item) => (
              <span
                key={item}
                className="rounded border border-cyan-400/25 bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-100"
              >
                {titleCase(item)}
              </span>
            ))}
          </div>
        ) : null}
      </section>

      {examples.length ? (
        <section className="card p-5">
          <p className="label">Try one of these</p>
          <div className="mt-3 space-y-2">
            {examples.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => onSend?.(example)}
                disabled={loading}
                className="w-full rounded border border-app-border bg-app-surface px-3 py-3 text-left text-sm leading-5 text-slate-300 transition hover:border-cyan-400/60 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                {example}
              </button>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
