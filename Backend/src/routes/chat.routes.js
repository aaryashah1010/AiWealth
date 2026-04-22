import { Router } from "express";
import { handleChat } from "../controllers/chat.controller.js";
import { asyncHandler } from "../middleware/error.middleware.js";

const router = Router();

router.post("/", asyncHandler(handleChat));

export default router;
