# 🧠 AI Wealth Copilot — Architecture Guide

## ⚠️ IMPORTANT

This document defines the **STRICT code structure** of the project.

All contributors and AI tools MUST follow this structure.

DO NOT:

* Merge layers
* Skip folders
* Combine responsibilities

---

# 🏗️ SYSTEM ARCHITECTURE

```id="xrrrbe"
Frontend (React)
        ↓
Node.js Backend (LLM Orchestrator)
        ↓
Python FastAPI (MCP Tool Server)
```

---

# 📁 ROOT STRUCTURE

```id="u40h4w"
ai-wealth-copilot/
├── frontend/
├── backend/
├── python-service/
```

---

# 🔵 BACKEND STRUCTURE (Node.js)

```id="2p4dzh"
backend/
├── src/
│   ├── config/
│   │     openai.config.js
│   │     env.config.js
│
│   ├── controllers/
│   │     chat.controller.js
│
│   ├── routes/
│   │     chat.routes.js
│
│   ├── services/
│   │     openai.service.js
│   │     toolRouter.service.js
│   │     python.service.js
│
│   ├── repositories/
│   │     (reserved for future DB layer)
│
│   ├── models/
│   │     (reserved for future schemas)
│
│   ├── middleware/
│   │     error.middleware.js
│
│   ├── utils/
│   │     logger.js
│
│   ├── types/
│   │     tool.types.js
│
│   ├── app.js
│   ├── server.js
```

---

## 🔁 Backend Flow

```id="8xshh9"
chat.controller
   ↓
toolRouter.service
   ↓
openai.service
   ↓
python.service
   ↓
FastAPI (Python tools)
```

---

## 🧠 Layer Responsibilities

| Layer      | Responsibility             |
| ---------- | -------------------------- |
| Controller | Handle request/response    |
| Service    | Business logic             |
| Repository | External/API calls         |
| Config     | Environment + OpenAI setup |
| Middleware | Error handling             |
| Utils      | Helper functions           |
| Types      | Tool schemas               |

---

# 🟡 PYTHON SERVICE STRUCTURE

```id="88c0a5"
python-service/
├── app/
│   ├── api/
│   │     routes.py
│
│   ├── services/
│   │     portfolio.py
│   │     simulation.py
│   │     stocks.py
│
│   ├── models/
│   │     response_model.py
│
│   ├── utils/
│   │     helpers.py
│
│   ├── main.py
```

---

## 🧩 Python Role (MCP Tool Server)

Each endpoint acts as a **tool**:

| Tool       | Endpoint     |
| ---------- | ------------ |
| Portfolio  | `/portfolio` |
| Simulation | `/simulate`  |
| Stock      | `/stock`     |

---

# 🟢 FRONTEND STRUCTURE

```id="kh43we"
frontend/
├── src/
│   ├── components/
│   │     ChatBox.jsx
│   │     MessageBubble.jsx
│   │     InputBar.jsx
│   │     PortfolioCard.jsx
│   │     SimulationCard.jsx
│   │     StockCard.jsx
│
│   ├── pages/
│   │     Home.jsx
│
│   ├── services/
│   │     api.js
│
│   ├── App.jsx
│   ├── main.jsx
```

---

# 🔒 ARCHITECTURAL RULES

## 1. Separation of Concerns

* No business logic in controllers
* No API calls in controllers
* Services must remain independent

---

## 2. MCP Design Pattern

```id="mn9qk5"
LLM → selects tool → backend executes → returns structured data
```

---

## 3. No Tight Coupling

* Node must not contain financial logic
* Python must not contain UI logic

---

## 4. Scalability First

Even if unused:

* repositories/
* models/

MUST exist.

---

# ⚙️ TOOL SCHEMA (types/tool.types.js)

```id="yhy30v"
module.exports = {
  portfolio: ["amount", "risk"],
  simulation: ["amount", "years", "rate"],
  stock: ["ticker"]
};
```

---

# 🚨 ERROR HANDLING

All errors must go through middleware:

```id="9bmyd4"
error.middleware.js
```

---

# 🎯 DESIGN PRINCIPLE

> This project is built like a real system — not a demo.

* Modular
* Scalable
* Tool-driven
* AI-orchestrated

---

# 🚀 FINAL NOTE

Any AI-generated code must follow this structure EXACTLY.

If structure deviates → regenerate.

---

**This file is the source of truth for the project architecture.**
