import { pythonService } from "../services/python.service.js";
import {
  toAllocationObject,
  toNumber,
  toRisk,
  toTicker,
} from "../utils/paramNormalizer.js";
import { BadRequestError } from "../utils/AppError.js";

/**
 * MCP-inspired tool registry.
 *
 * Each entry defines:
 *   - name           : canonical tool identifier
 *   - description    : used in the LLM system prompt
 *   - requiredParams : parameter names the LLM MUST provide
 *   - responseKey    : key under which the tool's data is attached to the final response
 *   - normalize(p)   : sanitizes LLM params → Python-ready params (throws on bad input)
 *   - handler(p)     : executes the tool against the Python service
 *   - successMessage : human-readable status line in the final response
 */
const TOOLS = {
  portfolio: {
    name: "portfolio",
    description: "Generates investment allocation (equity/bonds/crypto/cash) based on risk.",
    requiredParams: ["amount", "risk"],
    responseKey: "portfolio",
    successMessage: "Portfolio generated successfully",
    normalize: (params) => {
      const amount = toNumber(params.amount, "amount");
      if (amount <= 0) throw new BadRequestError("amount must be > 0");
      const risk = toRisk(params.risk);
      return { amount, risk };
    },
    handler: (params) => pythonService.getPortfolio(params),
  },

  simulation: {
    name: "simulation",
    description: "Simulates lump-sum or SIP investment growth over N years at rate r (percent).",
    requiredParams: ["amount", "years", "rate"],
    responseKey: "simulation",
    successMessage: "Simulation computed successfully",
    normalize: (params) => {
      const amount = toNumber(params.amount, "amount");
      const years = toNumber(params.years, "years");
      const rate = toNumber(params.rate, "rate");
      if (amount <= 0) throw new BadRequestError("amount must be > 0");
      if (years <= 0) throw new BadRequestError("years must be > 0");
      if (rate < 0) throw new BadRequestError("rate must be >= 0");
      const out = { amount, years, rate };
      if (params.sip !== undefined && params.sip !== null && params.sip !== "") {
        const sip = toNumber(params.sip, "sip");
        if (sip < 0) throw new BadRequestError("sip must be >= 0");
        out.sip = sip;
      }
      return out;
    },
    handler: (params) => pythonService.runSimulation(params),
  },

  stock: {
    name: "stock",
    description: "Fetches current price and change % for a stock ticker.",
    requiredParams: ["ticker"],
    responseKey: "stock",
    successMessage: "Stock quote fetched successfully",
    normalize: (params) => ({ ticker: toTicker(params.ticker) }),
    handler: (params) => pythonService.getStock(params),
  },

  rebalance: {
    name: "rebalance",
    description: "Computes rebalance actions to align a current allocation with the target for a risk level.",
    requiredParams: ["current", "risk"],
    responseKey: "rebalance",
    successMessage: "Rebalance plan generated successfully",
    normalize: (params) => {
      const current = toAllocationObject(params.current, "current");
      const risk = toRisk(params.risk);
      return { current, risk };
    },
    handler: (params) => pythonService.rebalance(params),
  },

  clarify: {
    name: "clarify",
    description:
      "Asks a follow-up question when required financial inputs are missing or ambiguous.",
    requiredParams: ["question"],
    responseKey: "clarification",
    successMessage: "More information is needed",
    normalize: (params) => {
      const question =
        typeof params.question === "string" ? params.question.trim() : "";
      if (!question) throw new BadRequestError("clarify question is required");

      const missing = Array.isArray(params.missing)
        ? params.missing
            .filter((item) => typeof item === "string" && item.trim())
            .map((item) => item.trim())
        : [];

      const examples = Array.isArray(params.examples)
        ? params.examples
            .filter((item) => typeof item === "string" && item.trim())
            .map((item) => item.trim())
            .slice(0, 3)
        : [];

      return { question, missing, examples };
    },
    handler: async (params) => params,
  },
};

export const getTool = (name) => TOOLS[name] || null;

export const listToolNames = () => Object.keys(TOOLS);

export const getToolsForPrompt = () =>
  Object.values(TOOLS).map((t) => ({
    name: t.name,
    description: t.description,
    required: t.requiredParams,
  }));

export const assertRequiredParams = (tool, params) => {
  const missing = tool.requiredParams.filter(
    (key) => params?.[key] === undefined || params[key] === null || params[key] === ""
  );
  if (missing.length) {
    throw new BadRequestError(
      `Tool '${tool.name}' missing required params: ${missing.join(", ")}`,
      { tool: tool.name, missing }
    );
  }
};

export default TOOLS;
