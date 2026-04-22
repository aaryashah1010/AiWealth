import { isProd } from "../config/env.config.js";

const format = (level, message, meta) => {
  const timestamp = new Date().toISOString();
  const base = `[${timestamp}] [${level}] ${message}`;
  if (!meta) return base;
  try {
    return `${base} ${JSON.stringify(meta)}`;
  } catch {
    return base;
  }
};

export const logger = {
  info: (message, meta) => console.log(format("INFO", message, meta)),
  warn: (message, meta) => console.warn(format("WARN", message, meta)),
  error: (message, meta) => console.error(format("ERROR", message, meta)),
  debug: (message, meta) => {
    if (!isProd) console.debug(format("DEBUG", message, meta));
  },
};
