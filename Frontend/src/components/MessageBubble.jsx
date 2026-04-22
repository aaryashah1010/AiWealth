const roleStyles = {
  user: "ml-auto border-cyan-400/30 bg-cyan-500/12 text-cyan-50",
  assistant: "mr-auto border-app-border bg-app-panel text-slate-200",
};

export default function MessageBubble({ message, loading = false }) {
  const isUser = message.role === "user";
  const wrapper = isUser ? "justify-end" : "justify-start";
  const bubble = roleStyles[message.role] || roleStyles.assistant;

  return (
    <div className={`flex ${wrapper}`}>
      <div className={`max-w-[86%] rounded border px-4 py-3 ${bubble}`}>
        <div className="mb-1 flex items-center gap-2">
          <span className="text-xs font-medium uppercase tracking-normal text-app-muted">
            {isUser ? "You" : "Copilot"}
          </span>
          {message.tool ? (
            <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] text-cyan-200">
              {message.tool}
            </span>
          ) : null}
        </div>
        <p className="whitespace-pre-wrap break-words text-sm leading-6">
          {message.content}
          {loading ? <span className="ml-1 animate-pulse">...</span> : null}
        </p>
      </div>
    </div>
  );
}
