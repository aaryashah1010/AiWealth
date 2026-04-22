import { BadRequestError } from "./AppError.js";
import { RISK_LEVELS } from "../types/tool.types.js";

const NUMERIC_RE = /^-?\d+(\.\d+)?$/;

const WORD_NUMBERS = new Set([
  "lakh", "lakhs", "crore", "crores", "thousand", "million", "billion",
  "hundred", "ten", "twenty", "fifty", "hundred",
]);

export const toNumber = (value, field) => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value !== "string") {
    throw new BadRequestError(`${field} must be a number`);
  }
  const trimmed = value.trim().replace(/[,\s]/g, "");
  if (!trimmed) throw new BadRequestError(`${field} is required`);

  const lower = trimmed.toLowerCase();
  for (const word of WORD_NUMBERS) {
    if (lower.includes(word)) {
      throw new BadRequestError(
        `${field} must be numeric (got "${value}"). Use digits, not words.`
      );
    }
  }

  if (!NUMERIC_RE.test(trimmed)) {
    throw new BadRequestError(`${field} must be a valid number (got "${value}")`);
  }
  const num = Number(trimmed);
  if (!Number.isFinite(num)) {
    throw new BadRequestError(`${field} must be a finite number`);
  }
  return num;
};

export const toRisk = (value) => {
  if (typeof value !== "string") {
    throw new BadRequestError("risk must be a string");
  }
  const normalized = value.trim().toLowerCase();
  if (!RISK_LEVELS.includes(normalized)) {
    throw new BadRequestError(
      `risk must be one of: ${RISK_LEVELS.join(", ")}`
    );
  }
  return normalized;
};

export const toTicker = (value) => {
  if (typeof value !== "string") {
    throw new BadRequestError("ticker must be a string");
  }
  const normalized = value.trim().toUpperCase();
  if (!/^[A-Z0-9][A-Z0-9.\-]{0,14}$/.test(normalized)) {
    throw new BadRequestError(`ticker has an invalid format: "${value}"`);
  }
  return normalized;
};

export const toAllocationObject = (value, field = "current") => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new BadRequestError(`${field} must be an object of {asset: percent}`);
  }
  const out = {};
  let total = 0;
  for (const [asset, raw] of Object.entries(value)) {
    if (typeof asset !== "string" || !asset.trim()) {
      throw new BadRequestError(`${field} keys must be non-empty asset names`);
    }
    const pct = toNumber(raw, `${field}.${asset}`);
    if (pct < 0) {
      throw new BadRequestError(`${field}.${asset} must be >= 0`);
    }
    out[asset.trim().toLowerCase()] = pct;
    total += pct;
  }
  if (Object.keys(out).length === 0) {
    throw new BadRequestError(`${field} must not be empty`);
  }
  if (total < 98 || total > 102) {
    throw new BadRequestError(
      `${field} allocation must sum to ~100 (got ${total.toFixed(2)})`
    );
  }
  return out;
};
