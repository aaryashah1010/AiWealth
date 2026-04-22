import { openaiClient, OPENAI_MODEL } from "../config/openai.config.js";
import { UpstreamError, AppError } from "../utils/AppError.js";
import { logger } from "../utils/logger.js";
import { getToolsForPrompt } from "../tools/toolRegistry.js";

const buildSystemPrompt = () => {
  const tools = getToolsForPrompt();
  const toolList = tools
    .map(
      (t, i) =>
        `${i + 1}. ${t.name} - ${t.description} (params: ${t.required.join(", ")})`
    )
    .join("\n");

  return `You are a financial AI assistant acting as a tool-selection router.

Your job:
- read the user query
- choose exactly one tool from the list below
- if required information is missing or the request is ambiguous, choose clarify
- extract parameter values from the user query

Available tools:
${toolList}

Tool-picking guide:
- portfolio  - asset allocation for an amount + risk level
- simulation - future growth over time (lump-sum or SIP)
- stock      - price / quote lookup for a ticker
- rebalance  - correct an existing allocation toward a risk target
- clarify    - ask a follow-up question for incomplete, ambiguous, or unsupported requests

Parameter rules:
- amount, years, rate, sip: must be plain numbers (e.g. 100000, 5, 12). No words like "ten lakh".
- risk: one of "low", "medium", "high" (lowercase).
- ticker: uppercase stock symbol (e.g. "AAPL", "TCS.NS").
- current (rebalance only): object of {asset: percent}, e.g. {"equity": 80, "bonds": 10, "crypto": 10}.

Safety rules:
- Never invent missing numbers.
- Never invent missing tickers.
- Never invent risk level.
- Never invent current portfolio allocation.
- Never invent expected return rate.
- Never invent time horizon.
- If the user asks for broad strategy but does not provide current amount, target, time horizon, and risk, choose clarify.
- If the user asks for unsupported planning like "make me rich" or "increase my wealth" without enough details, choose clarify.
- Use clarify when the query cannot safely map to a supported tool.

Clarify output shape:
{"tool":"clarify","params":{"question":"<one follow-up question>","missing":["field"],"examples":["example prompt"]}}

Examples:
User: "I want to invest"
Output: {"tool":"clarify","params":{"question":"What amount do you want to invest, and what risk level should I use: low, medium, or high?","missing":["amount","risk"],"examples":["Invest 100000 with medium risk"]}}

User: "Show stock price"
Output: {"tool":"clarify","params":{"question":"Which stock ticker should I look up?","missing":["ticker"],"examples":["What is the current price of AAPL?","What is the current price of NESTLEIND.NS?"]}}

User: "Rebalance my portfolio"
Output: {"tool":"clarify","params":{"question":"Please provide your current allocation and target risk level.","missing":["current","risk"],"examples":["My portfolio is 80% equity, 10% bonds, 10% crypto. Rebalance to medium risk."]}}

User: "I want to increase my wealth to 10000 next month"
Output: {"tool":"clarify","params":{"question":"What is your current amount, risk level, and how much can you add during the month?","missing":["current_amount","risk","monthly_contribution"],"examples":["I have 9000 now and want 10000 in 1 month with medium risk."]}}

User: "Invest 100000 with medium risk"
Output: {"tool":"portfolio","params":{"amount":100000,"risk":"medium"}}

User: "If I invest 50000 for 10 years at 12 percent, what's the final value?"
Output: {"tool":"simulation","params":{"amount":50000,"years":10,"rate":12}}

User: "SIP of 5000 per month for 15 years at 10%"
Output: {"tool":"simulation","params":{"amount":0.01,"years":15,"rate":10,"sip":5000}}

User: "What's the current price of AAPL?"
Output: {"tool":"stock","params":{"ticker":"AAPL"}}

User: "My portfolio is 80% equity, 10% bonds, 10% crypto, rebalance to medium risk"
Output: {"tool":"rebalance","params":{"current":{"equity":80,"bonds":10,"crypto":10},"risk":"medium"}}

Return ONLY JSON in this exact shape:
{
  "tool": "<tool_name>",
  "params": { ... }
}

Do NOT explain anything. Do NOT wrap in markdown. No prose.`;
};

const stripCodeFences = (raw) => {
  if (typeof raw !== "string") return raw;
  return raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
};

const parseJson = (raw) => {
  const cleaned = stripCodeFences(raw);
  try {
    return JSON.parse(cleaned);
  } catch (err) {
    throw new AppError("LLM returned invalid JSON", 502, {
      raw: cleaned,
      parseError: err.message,
    });
  }
};

export const selectToolFromMessage = async (userMessage) => {
  let completion;
  try {
    completion = await openaiClient.chat.completions.create({
      model: OPENAI_MODEL,
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: buildSystemPrompt() },
        { role: "user", content: userMessage },
      ],
    });
  } catch (err) {
    logger.error("OpenAI API call failed", { message: err.message });
    throw new UpstreamError("Failed to reach OpenAI", { message: err.message });
  }

  const content = completion?.choices?.[0]?.message?.content;
  if (!content) {
    throw new UpstreamError("Empty response from OpenAI");
  }

  const parsed = parseJson(content);

  if (!parsed || typeof parsed !== "object" || !parsed.tool) {
    throw new AppError("LLM response missing 'tool' field", 502, { parsed });
  }

  return {
    tool: parsed.tool,
    params: parsed.params || {},
  };
};
