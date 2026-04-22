export default function InputBar({ value, loading, canSend, onChange, onSend }) {
  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (canSend) onSend();
    }
  };

  return (
    <div className="flex items-end gap-3">
      <label className="sr-only" htmlFor="chat-message">
        Message
      </label>
      <textarea
        id="chat-message"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={handleKeyDown}
        rows={2}
        placeholder="Ask for a portfolio, simulation, stock quote, or rebalance..."
        className="min-h-[52px] flex-1 resize-none rounded border border-app-border bg-app-bg px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/80"
      />
      <button
        type="button"
        onClick={onSend}
        disabled={!canSend}
        className="h-[52px] rounded border border-cyan-400/30 bg-cyan-500 px-5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:border-app-border disabled:bg-slate-700 disabled:text-slate-400"
      >
        {loading ? "Sending" : "Send"}
      </button>
    </div>
  );
}
