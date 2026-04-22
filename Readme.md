# 🚀 AI Wealth Copilot — Full Build Specification

## ⚠️ IMPORTANT RULES (DO NOT BREAK)

* Follow folder structure EXACTLY
* Do NOT merge backend and frontend
* Do NOT rename files
* Do NOT add unnecessary features
* Focus on clean UI + working flow

---

# 🧠 PROJECT OVERVIEW

AI Wealth Copilot is a fintech-style AI assistant that:

* takes user queries via chat
* uses LLM to decide actions
* calls backend tools
* returns structured financial insights

This is NOT a chatbot.
This is a **tool-augmented AI system**.

---

# 🏗️ ARCHITECTURE

Frontend (React + Tailwind)
↓
Node.js Backend (LLM Orchestrator)
↓
Python FastAPI (Financial Engine)
↓
yFinance (Data)

---

# 📁 FOLDER STRUCTURE (STRICT)

```
ai-wealth-copilot/
├── frontend/
├── backend/
├── python-service/
```

---

# 🔵 FRONTEND GUIDE (React)

## Tech Stack

* React (Vite)
* Tailwind CSS
* Recharts (for charts)

---

## Structure

```
frontend/
├── src/
│   ├── components/
│   │     ChatBox.jsx
│   │     MessageBubble.jsx
│   │     InputBar.jsx
│   │     PortfolioCard.jsx
│   │     SimulationCard.jsx
│   │     StockCard.jsx
│   ├── pages/
│   │     Home.jsx
│   ├── services/
│   │     api.js
│   ├── App.jsx
│   ├── main.jsx
```

---

## UI REQUIREMENTS

### Layout

* Sidebar (optional simple)
* Main Chat Panel (left)
* Insights Panel (right)

---

## Features

### Chat UI

* Message list
* Input box
* Send button

---

### Insights Panel (IMPORTANT)

When response comes, show:

1. Portfolio Card

* Equity %
* Bonds %
* Crypto %

2. Simulation Card

* Final amount
* Years
* Rate

3. Stock Card

* Stock price
* Change %

---

## Chart (MANDATORY)

* Use Recharts
* Show investment growth line chart

---

## API CALL

```
POST /chat
{
  "message": "Invest 100000"
}
```

---

# 🟢 BACKEND GUIDE (Node.js)

## Tech Stack

* Node.js
* Express

---

## Structure

```
backend/
├── src/
│   ├── controllers/
│   │     chat.controller.js
│   ├── services/
│   │     llm.service.js
│   │     finance.service.js
│   ├── routes/
│   │     chat.routes.js
│   ├── config/
│   ├── app.js
```

---

## Responsibilities

* Handle `/chat`
* Call LLM
* Detect intent
* Call Python APIs
* Return structured JSON

---

## Chat Flow

User → /chat
↓
LLM decides intent
↓
Call Python API
↓
Return response + data

---

## Example Response

```
{
  "message": "Recommended portfolio...",
  "portfolio": {
    "equity": 60,
    "bonds": 30,
    "crypto": 10
  },
  "simulation": {
    "final": 176000
  }
}
```

---

# 🟡 PYTHON SERVICE (FastAPI)

## Tech Stack

* FastAPI
* yFinance

---

## Structure

```
python-service/
├── app/
│   ├── api/
│   │     routes.py
│   ├── services/
│   │     portfolio.py
│   │     simulation.py
│   │     stocks.py
│   ├── main.py
```

---

## APIs

### Portfolio

```
GET /portfolio?amount=100000&risk=medium
```

---

### Simulation

```
GET /simulate?amount=100000&years=5&rate=12
```

---

### Stock

```
GET /stock?ticker=AAPL
```

---

## Logic

### Portfolio

* low → bonds heavy
* medium → balanced
* high → equity heavy

---

### Simulation

Formula:

```
Final = P × (1 + r)^t
```

---

### Stock

* use yFinance

---

# 🎨 UI DESIGN

## Theme

* Dark mode
* Clean fintech style

## Colors

* Background: dark
* Cards: slightly lighter
* Accent: blue / purple

---

# 🎯 MVP FEATURES (DO ONLY THIS)

* Chat input
* Portfolio suggestion
* Simulation
* Stock price
* Charts

---

# ❌ DO NOT ADD

* Auth
* Database
* Payments
* Complex infra

---

# 🚀 FINAL GOAL

System should:

* accept user input
* call backend tools
* show structured UI
* display charts + cards

---

# 🧠 KEY DIFFERENTIATOR

This project MUST show:

* LLM + tool calling
* backend computation
* structured UI (not plain chat)
* real financial logic

---

# 🏁 END RESULT

A working fintech-style AI product that:

* looks production-level
* is demo-ready
* matches real startup expectations
