export const TOOL_NAMES = Object.freeze({
  PORTFOLIO: "portfolio",
  SIMULATION: "simulation",
  STOCK: "stock",
  REBALANCE: "rebalance",
  CLARIFY: "clarify",
});

export const RISK_LEVELS = Object.freeze(["low", "medium", "high"]);

export const TOOL_SCHEMAS = Object.freeze({
  [TOOL_NAMES.PORTFOLIO]: {
    name: TOOL_NAMES.PORTFOLIO,
    required: ["amount", "risk"],
    params: {
      amount: { type: "number", min: 0 },
      risk: { type: "string", enum: RISK_LEVELS },
    },
  },
  [TOOL_NAMES.SIMULATION]: {
    name: TOOL_NAMES.SIMULATION,
    required: ["amount", "years", "rate"],
    params: {
      amount: { type: "number", min: 0 },
      years: { type: "number", min: 0 },
      rate: { type: "number" },
      sip: { type: "number", min: 0, optional: true },
    },
  },
  [TOOL_NAMES.STOCK]: {
    name: TOOL_NAMES.STOCK,
    required: ["ticker"],
    params: {
      ticker: { type: "string" },
    },
  },
  [TOOL_NAMES.REBALANCE]: {
    name: TOOL_NAMES.REBALANCE,
    required: ["current", "risk"],
    params: {
      current: { type: "object" },
      risk: { type: "string", enum: RISK_LEVELS },
    },
  },
  [TOOL_NAMES.CLARIFY]: {
    name: TOOL_NAMES.CLARIFY,
    required: ["question"],
    params: {
      question: { type: "string" },
      missing: { type: "array", optional: true },
      examples: { type: "array", optional: true },
    },
  },
});

export const isValidTool = (tool) =>
  typeof tool === "string" && Object.values(TOOL_NAMES).includes(tool);

export const validateToolCall = (tool, params) => {
  if (!isValidTool(tool)) {
    return { valid: false, reason: `Unknown tool: ${tool}` };
  }

  const schema = TOOL_SCHEMAS[tool];
  const p = params || {};

  for (const key of schema.required) {
    if (p[key] === undefined || p[key] === null || p[key] === "") {
      return { valid: false, reason: `Missing required param: ${key}` };
    }
  }

  for (const [key, rule] of Object.entries(schema.params)) {
    if (p[key] === undefined) continue;
    if (rule.type === "number" && typeof p[key] !== "number") {
      return { valid: false, reason: `Param ${key} must be a number` };
    }
    if (rule.type === "string" && typeof p[key] !== "string") {
      return { valid: false, reason: `Param ${key} must be a string` };
    }
    if (
      rule.type === "object" &&
      (!p[key] || typeof p[key] !== "object" || Array.isArray(p[key]))
    ) {
      return { valid: false, reason: `Param ${key} must be an object` };
    }
    if (rule.type === "array" && !Array.isArray(p[key])) {
      return { valid: false, reason: `Param ${key} must be an array` };
    }
    if (rule.min !== undefined && p[key] < rule.min) {
      return { valid: false, reason: `Param ${key} must be >= ${rule.min}` };
    }
    if (rule.enum && !rule.enum.includes(p[key])) {
      return {
        valid: false,
        reason: `Param ${key} must be one of: ${rule.enum.join(", ")}`,
      };
    }
  }

  return { valid: true };
};
