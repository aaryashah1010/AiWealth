import OpenAI from "openai";
import { env } from "./env.config.js";

export const openaiClient = new OpenAI({
  apiKey: env.openai.apiKey,
});

export const OPENAI_MODEL = env.openai.model;
