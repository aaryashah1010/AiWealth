import test from "node:test";
import assert from "node:assert/strict";

process.env.OPENAI_API_KEY ||= "test-api-key";

const { createToolRouter } = await import("../src/services/toolRouter.service.js");

const silentLog = {
  info: () => {},
};

const makeTool = ({ name, requiredParams, responseKey, successMessage, data, normalize }) => ({
  name,
  requiredParams,
  responseKey,
  successMessage,
  normalize: normalize || ((params) => params),
  handler: async (params) => {
    data.calls?.push(params);
    return data.result;
  },
});

test("routeUserMessage executes the selected portfolio tool and shapes the response", async () => {
  const params = { amount: 100000, risk: "medium" };
  const data = {
    calls: [],
    result: { equity: 60, bonds: 30, crypto: 10 },
  };
  const router = createToolRouter({
    selectTool: async () => ({ tool: "portfolio", params }),
    getToolByName: () =>
      makeTool({
        name: "portfolio",
        requiredParams: ["amount", "risk"],
        responseKey: "portfolio",
        successMessage: "Portfolio generated successfully",
        data,
      }),
    log: silentLog,
  });

  const result = await router.routeUserMessage("Invest 100000 with medium risk");

  assert.deepEqual(data.calls, [params]);
  assert.deepEqual(result, {
    success: true,
    message: "Portfolio generated successfully",
    tool: "portfolio",
    params,
    portfolio: data.result,
  });
});

test("routeUserMessage executes the selected simulation tool", async () => {
  const params = { amount: 100000, years: 5, rate: 12 };
  const data = {
    result: { final: 176000, years: 5, rate: 12 },
  };
  const router = createToolRouter({
    selectTool: async () => ({ tool: "simulation", params }),
    getToolByName: () =>
      makeTool({
        name: "simulation",
        requiredParams: ["amount", "years", "rate"],
        responseKey: "simulation",
        successMessage: "Simulation computed successfully",
        data,
      }),
    log: silentLog,
  });

  const result = await router.routeUserMessage("Simulate growth");

  assert.equal(result.message, "Simulation computed successfully");
  assert.equal(result.tool, "simulation");
  assert.deepEqual(result.simulation, data.result);
});

test("routeUserMessage includes the ticker in stock responses", async () => {
  const stock = { ticker: "AAPL", price: 200, changePercent: 1.5 };
  const router = createToolRouter({
    selectTool: async () => ({ tool: "stock", params: { ticker: "AAPL" } }),
    getToolByName: () =>
      makeTool({
        name: "stock",
        requiredParams: ["ticker"],
        responseKey: "stock",
        successMessage: "Stock quote fetched successfully",
        data: { result: stock },
      }),
    log: silentLog,
  });

  const result = await router.routeUserMessage("AAPL price");

  assert.equal(result.message, "Stock quote fetched successfully");
  assert.deepEqual(result.stock, stock);
});

test("routeUserMessage uses clarification question as the final message", async () => {
  const clarification = {
    question: "Which stock ticker should I look up?",
    missing: ["ticker"],
    examples: ["What is the current price of AAPL?"],
  };
  const router = createToolRouter({
    selectTool: async () => ({ tool: "clarify", params: clarification }),
    getToolByName: () =>
      makeTool({
        name: "clarify",
        requiredParams: ["question"],
        responseKey: "clarification",
        successMessage: "More information is needed",
        data: { result: clarification },
      }),
    log: silentLog,
  });

  const result = await router.routeUserMessage("Show stock price");

  assert.equal(result.message, clarification.question);
  assert.deepEqual(result.clarification, clarification);
});

test("routeUserMessage rejects invalid LLM tool invocations before executing tools", async () => {
  let executed = false;
  const router = createToolRouter({
    selectTool: async () => ({
      tool: "simulation",
      params: { amount: 100000 },
    }),
    getToolByName: () => ({
      name: "simulation",
      requiredParams: ["amount", "years", "rate"],
      responseKey: "simulation",
      successMessage: "Simulation computed successfully",
      normalize: (params) => params,
      handler: async () => {
        executed = true;
      },
    }),
    log: silentLog,
  });

  await assert.rejects(
    () => router.routeUserMessage("Simulate with missing params"),
    {
      name: "BadRequestError",
      message: "Tool 'simulation' missing required params: years, rate",
    }
  );
  assert.equal(executed, false);
});
