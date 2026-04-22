import app from "./app.js";
import { env } from "./config/env.config.js";
import { logger } from "./utils/logger.js";

const server = app.listen(env.port, () => {
  logger.info(`AI Wealth backend listening on port ${env.port}`, {
    env: env.nodeEnv,
    pythonService: env.pythonService.baseUrl,
  });
});

const shutdown = (signal) => {
  logger.warn(`Received ${signal}, shutting down gracefully`);
  server.close((err) => {
    if (err) {
      logger.error("Error during shutdown", { message: err.message });
      process.exit(1);
    }
    process.exit(0);
  });

  setTimeout(() => {
    logger.error("Force exit after shutdown timeout");
    process.exit(1);
  }, 10_000).unref();
};

["SIGINT", "SIGTERM"].forEach((sig) => process.on(sig, () => shutdown(sig)));

process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled promise rejection", {
    reason: reason instanceof Error ? reason.message : String(reason),
  });
});

process.on("uncaughtException", (err) => {
  logger.error("Uncaught exception", { message: err.message, stack: err.stack });
  shutdown("uncaughtException");
});
