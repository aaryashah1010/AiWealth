import { BadRequestError } from "../utils/AppError.js";
import { routeUserMessage } from "../services/toolRouter.service.js";

export const handleChat = async (req, res) => {
  const { message } = req.body || {};

  if (!message || typeof message !== "string" || message.trim() === "") {
    throw new BadRequestError("Field 'message' is required and must be a non-empty string");
  }

  const result = await routeUserMessage(message.trim());

  res.status(200).json(result);
};
