You are working in the existing repo at d:\Projects\Aiwealth.

🎯 Goal

Upgrade the Backend (Node.js) and python-services (FastAPI) into a clean, production-grade AI-native fintech tool engine suitable for an AI Engineer internship.

Focus:

Python-heavy financial computation
Tool-based LLM orchestration (MCP-inspired design)
Clean API contracts between Node ↔ Python
Strong, deterministic financial logic
No frontend changes
⚠️ Constraints (IMPORTANT)

Do NOT:

Modify frontend
Rename root folders
Delete existing files
Expose secrets from .env
Add unrelated refactors
Break existing API behavior
🧱 CURRENT SYSTEM
Backend (Node.js / Express ESM)
Endpoint: /api/chat
Uses OpenAI to select a tool
Calls Python FastAPI service via HTTP
Python Service (FastAPI)

Existing tools:

portfolio
simulation
stock

Structure:

app/main.py
app/api/routes.py
app/services/portfolio.py
app/services/simulation.py
app/services/stocks.py
app/models/response_model.py
app/utils/helpers.py
🔥 PRIMARY OBJECTIVE

Transform system into a:

“AI-native financial tool engine (MCP-inspired architecture)”

Where:

LLM selects tools
Backend validates + routes
Python computes finance logic
Backend returns clean structured response
🧠 BACKEND TASKS (Node.js)
1. Fix Python response unwrapping

Python returns:

{
  "tool": "portfolio",
  "success": true,
  "data": {...},
  "error": null
}

Backend MUST convert it into:

{
  "success": true,
  "message": "Portfolio generated successfully",
  "tool": "portfolio",
  "params": {...},
  "portfolio": {...}
}
Rules:
Unwrap data field
Remove Python envelope from final response
If success: false → throw UpstreamError with details
2. Create TOOL REGISTRY (IMPORTANT REFACTOR)

Create:

Backend/src/tools/toolRegistry.js

Each tool should be defined like:

{
  name: "portfolio",
  description: "Generates investment allocation based on risk",
  requiredParams: ["amount", "risk"],
  responseKey: "portfolio",
  handler: async (params) => {}
}
Tools:
portfolio
simulation
stock
rebalance ← NEW TOOL

👉 Replace switch-case routing in toolRouter with registry-based execution.

3. Improve OpenAI tool selection

LLM output MUST be:

{
  "tool": "portfolio",
  "params": {}
}
Improve system prompt:

Make it understand:

portfolio allocation
SIP / lump-sum simulation
stock price lookup
portfolio rebalance

Add small examples:

portfolio → asset allocation
simulation → future growth
stock → quote lookup
rebalance → portfolio correction
4. Parameter normalization layer

Before calling Python:

Normalize:
"100000" → 100000
"12" → 12
"Tcs" → "TCS"
"Medium" → "medium"
Rules:
Only safe numeric conversion
Reject invalid words like "ten lakh"
Normalize risk → lowercase
Normalize ticker → uppercase
5. Add REBALANCE validation (backend)

Validate input:

{
  "current": {
    "equity": 80,
    "bonds": 10,
    "crypto": 10
  },
  "risk": "medium"
}

Rules:

current must be object
values must be numbers
sum ≈ 100
risk ∈ ["low","medium","high"]
🐍 PYTHON SERVICE TASKS
1. Improve portfolio.py

Keep backward compatibility:

amount
risk
allocation
breakdown
ADD:
rationale
expected_return_percent
risk_score
assumptions
Allocation logic:
low:
equity 25, bonds 65, crypto 5, cash 5
medium:
equity 55, bonds 30, crypto 10, cash 5
high:
equity 75, bonds 10, crypto 10, cash 5

Keep logic deterministic (rule-based, not ML).

2. Improve simulation.py

Keep /simulate?amount=100000&years=5&rate=12

ADD:
final value
total_invested
growth
series (year-wise breakdown)
CAGR echo
assumptions

Optional:

SIP support (only if non-breaking)
3. Add NEW SERVICE: rebalance.py

Create:

app/services/rebalance.py
Input:
current allocation
risk level
Output:
{
  "risk": "medium",
  "current": {...},
  "target": {...},
  "drift": {...},
  "actions": [
    {
      "asset": "equity",
      "action": "reduce",
      "by_percent": 25
    }
  ],
  "summary": "...",
  "risk_note": "..."
}
Logic:
Define target allocations per risk
Compare current vs target
Compute drift
Generate rebalance actions

Must be deterministic and testable.

4. Add FastAPI route

Add:

POST /rebalance

Request:

{
  "current": {...},
  "risk": "medium"
}

Response envelope:

{
  "tool": "rebalance",
  "success": true,
  "data": {...},
  "error": null
}
5. Improve stock.py

Keep simple and stable.

Return:

ticker
price
previous_close
change
change_percent
currency
name

Use yfinance (no over-engineering).

6. Update response_model.py

Add models for:

rebalance response

Keep existing models unchanged.

📌 FINAL EXPECTATION

After implementation:

Backend:
Uses tool registry (not switch-case)
Normalizes parameters
Unwraps Python responses
Handles errors cleanly
Supports 4 tools:
portfolio
simulation
stock
rebalance
Python:
Portfolio engine upgraded with richer output
Simulation enhanced with financial metrics
New rebalance engine added
Clean FastAPI routes for all tools
Deterministic financial logic

🧠 QUALITY BAR

No vague AI-only outputs
Python does real computation
Node handles orchestration only
Clean structured JSON everywhere
Production-like fintech architecture feel