import axios from "axios";
import { env } from "../config/env.config.js";
import { UpstreamError } from "../utils/AppError.js";
import { logger } from "../utils/logger.js";

const pythonClient = axios.create({
  baseURL: env.pythonService.baseUrl,
  timeout: env.pythonService.timeoutMs,
  headers: { "Content-Type": "application/json" },
});

/**
 * Unwrap the Python envelope `{tool, success, data, error}` into just `data`.
 * Throws UpstreamError on envelope failures or malformed bodies.
 */
const unwrap = (envelope, tool) => {
  if (!envelope || typeof envelope !== "object") {
    throw new UpstreamError(`Malformed response from Python (${tool})`, { envelope });
  }
  if (envelope.success === false) {
    throw new UpstreamError(
      envelope.error || `Python tool '${tool}' failed`,
      { tool, pythonError: envelope.error }
    );
  }
  if (envelope.success !== true || envelope.data == null) {
    throw new UpstreamError(`Unexpected Python envelope for '${tool}'`, { envelope });
  }
  return envelope.data;
};

const handleAxiosError = (err, tool, path) => {
  const status = err.response?.status;
  const body = err.response?.data;

  // Python already returned a structured error envelope — surface its message.
  if (body && typeof body === "object" && body.success === false && body.error) {
    throw new UpstreamError(body.error, { tool, status, path });
  }

  logger.error("Python service request failed", {
    path,
    tool,
    status,
    body,
    message: err.message,
  });
  throw new UpstreamError(
    `Python service request failed: ${path}`,
    { tool, status, body: body || err.message }
  );
};

const safeGet = async (path, params, tool) => {
  try {
    const { data } = await pythonClient.get(path, { params });
    return unwrap(data, tool);
  } catch (err) {
    if (err instanceof UpstreamError) throw err;
    handleAxiosError(err, tool, path);
  }
};

const safePost = async (path, body, tool) => {
  try {
    const { data } = await pythonClient.post(path, body);
    return unwrap(data, tool);
  } catch (err) {
    if (err instanceof UpstreamError) throw err;
    handleAxiosError(err, tool, path);
  }
};

export const pythonService = {
  getPortfolio: ({ amount, risk }) =>
    safeGet("/portfolio", { amount, risk }, "portfolio"),

  runSimulation: ({ amount, years, rate, sip }) =>
    safeGet("/simulate", { amount, years, rate, ...(sip != null ? { sip } : {}) }, "simulation"),

  getStock: ({ ticker }) =>
    safeGet("/stock", { ticker }, "stock"),

  rebalance: ({ current, risk }) =>
    safePost("/rebalance", { current, risk }, "rebalance"),
};
