import { useEffect, useRef } from "react";

import InputBar from "./InputBar.jsx";
import MessageBubble from "./MessageBubble.jsx";

export default function ChatBox({
  messages,
  input,
  loading,
  canSend,
  starterPrompts,
  onInputChange,
  onSend,
}) {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  return (
    <div className="panel flex h-full min-h-[620px] flex-col overflow-hidden">
      <header className="border-b border-app-border px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold tracking-normal text-white">
              AI Wealth Copilot
            </h1>
            <p className="mt-1 text-sm text-app-muted">
              Tool-augmented wealth assistant
            </p>
          </div>
          <div className="rounded border border-cyan-400/25 bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-200">
            Live backend
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-5">
        <div className="space-y-4">
          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}

          {loading ? (
            <MessageBubble
              message={{
                id: "loading",
                role: "assistant",
                content: "Routing request to financial tools...",
              }}
              loading
            />
          ) : null}
          <div ref={endRef} />
        </div>
      </div>

      <div className="border-t border-app-border bg-app-panel/70 px-4 py-4">
        <div className="mb-3 flex flex-wrap gap-2">
          {starterPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => onSend(prompt)}
              disabled={loading}
              className="max-w-full rounded border border-app-border bg-app-surface px-3 py-2 text-left text-xs text-slate-300 transition hover:border-cyan-400/60 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>

        <InputBar
          value={input}
          loading={loading}
          canSend={canSend}
          onChange={onInputChange}
          onSend={() => onSend()}
        />
      </div>
    </div>
  );
}
