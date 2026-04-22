import { useCallback, useMemo, useRef, useState } from "react";

import ChatBox from "../components/ChatBox.jsx";
import InsightsPanel from "../components/InsightsPanel.jsx";
import { sendChatMessage } from "../services/api.js";

const starterPrompts = [
  "Invest 100000 with medium risk",
  "Simulate 50000 for 10 years at 12%",
  "What is the current price of AAPL?",
  "My portfolio is 80% equity, 10% bonds, 10% crypto. Rebalance to medium risk.",
];

const createMessage = (role, content, extra = {}) => ({
  id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
  role,
  content,
  ...extra,
});

export default function Home() {
  const [messages, setMessages] = useState([
    createMessage(
      "assistant",
      "Ask for an allocation, simulation, stock quote, or rebalance plan."
    ),
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [latestInsight, setLatestInsight] = useState(null);
  const inFlightRef = useRef(false);

  const canSend = useMemo(
    () => input.trim().length > 0 && !loading,
    [input, loading]
  );

  const handleSend = useCallback(
    async (nextMessage = input) => {
      const trimmed = nextMessage.trim();
      if (!trimmed || inFlightRef.current) return;

      inFlightRef.current = true;
      setInput("");
      setLoading(true);
      setMessages((current) => [...current, createMessage("user", trimmed)]);

      try {
        const response = await sendChatMessage(trimmed);
        setLatestInsight(response);
        setMessages((current) => [
          ...current,
          createMessage("assistant", response.message || "Insight generated.", {
            tool: response.tool,
            data: response,
          }),
        ]);
      } catch (error) {
        setMessages((current) => [
          ...current,
          createMessage(
            "assistant",
            error.message || "Backend request failed. Check services and try again."
          ),
        ]);
      } finally {
        inFlightRef.current = false;
        setLoading(false);
      }
    },
    [input]
  );

  return (
    <main className="min-h-screen bg-app-bg text-app-text">
      <div className="mx-auto flex min-h-screen w-full max-w-[1440px] flex-col gap-4 p-4 lg:flex-row lg:p-6">
        <section className="min-h-[620px] flex-1 lg:basis-[58%]">
          <ChatBox
            messages={messages}
            input={input}
            loading={loading}
            canSend={canSend}
            starterPrompts={starterPrompts}
            onInputChange={setInput}
            onSend={handleSend}
          />
        </section>

        <section className="min-h-[620px] lg:basis-[42%]">
          <InsightsPanel
            latestInsight={latestInsight}
            onSend={handleSend}
            loading={loading}
          />
        </section>
      </div>
    </main>
  );
}
