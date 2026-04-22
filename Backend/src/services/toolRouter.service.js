import { selectToolFromMessage } from "./openai.service.js";
import { assertRequiredParams, getTool } from "../tools/toolRegistry.js";
import { BadRequestError } from "../utils/AppError.js";
import { logger } from "../utils/logger.js";

const buildMessage = (tool, data) =>
  tool.name === "clarify" ? data.question : tool.successMessage;

const runTool = async (tool, rawParams) => {
  assertRequiredParams(tool, rawParams);
  const normalized = tool.normalize(rawParams);
  const data = await tool.handler(normalized);

  return {
    success: true,
    message: buildMessage(tool, data),
    tool: tool.name,
    params: normalized,
    [tool.responseKey]: data,
  };
};

export const createToolRouter = ({
  selectTool = selectToolFromMessage,
  getToolByName = getTool,
  log = logger,
} = {}) => ({
  routeUserMessage: async (userMessage) => {
    const { tool: toolName, params: rawParams } = await selectTool(userMessage);
    log.info("LLM selected tool", { tool: toolName, params: rawParams });

    const tool = getToolByName(toolName);
    if (!tool) {
      throw new BadRequestError(`Unknown tool returned by LLM: '${toolName}'`);
    }

    return runTool(tool, rawParams);
  },

  invokeTool: async (toolName, rawParams) => {
    const tool = getToolByName(toolName);
    if (!tool) {
      throw new BadRequestError(`Unknown tool: '${toolName}'`);
    }

    return runTool(tool, rawParams);
  },
});

const defaultRouter = createToolRouter();

export const routeUserMessage = defaultRouter.routeUserMessage;
export const invokeTool = defaultRouter.invokeTool;
