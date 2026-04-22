import test from "node:test";
import assert from "node:assert/strict";

import { TOOL_NAMES, validateToolCall } from "../src/types/tool.types.js";

test("validateToolCall accepts a valid portfolio request", () => {
  assert.deepEqual(
    validateToolCall(TOOL_NAMES.PORTFOLIO, { amount: 100000, risk: "medium" }),
    { valid: true }
  );
});

test("validateToolCall rejects unknown tools", () => {
  assert.deepEqual(validateToolCall("retirement", {}), {
    valid: false,
    reason: "Unknown tool: retirement",
  });
});

test("validateToolCall rejects missing required params", () => {
  assert.deepEqual(validateToolCall(TOOL_NAMES.SIMULATION, { amount: 100000 }), {
    valid: false,
    reason: "Missing required param: years",
  });
});

test("validateToolCall rejects invalid param types", () => {
  assert.deepEqual(
    validateToolCall(TOOL_NAMES.PORTFOLIO, { amount: "100000", risk: "medium" }),
    { valid: false, reason: "Param amount must be a number" }
  );
});

test("validateToolCall rejects invalid risk values", () => {
  assert.deepEqual(
    validateToolCall(TOOL_NAMES.PORTFOLIO, { amount: 100000, risk: "aggressive" }),
    { valid: false, reason: "Param risk must be one of: low, medium, high" }
  );
});
