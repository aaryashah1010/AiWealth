import { AppError } from "../utils/AppError.js";
import { logger } from "../utils/logger.js";
import { isProd } from "../config/env.config.js";

export const notFoundHandler = (req, res, _next) => {
  res.status(404).json({
    success: false,
    error: {
      type: "NotFound",
      message: `Route not found: ${req.method} ${req.originalUrl}`,
    },
  });
};

export const errorHandler = (err, req, res, _next) => {
  const isKnown = err instanceof AppError;
  const statusCode = isKnown ? err.statusCode : 500;

  logger.error("Request failed", {
    path: req.originalUrl,
    method: req.method,
    statusCode,
    message: err.message,
    ...(isKnown ? { details: err.details } : {}),
  });

  res.status(statusCode).json({
    success: false,
    error: {
      type: err.name || "InternalServerError",
      message: isKnown || !isProd ? err.message : "Something went wrong",
      ...(isKnown && err.details ? { details: err.details } : {}),
      ...(!isProd && err.stack ? { stack: err.stack } : {}),
    },
  });
};

export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
