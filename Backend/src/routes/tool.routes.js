import { Router } from "express";
import { asyncHandler } from "../middleware/error.middleware.js";
import { invokeTool } from "../services/toolRouter.service.js";
import { listToolNames } from "../tools/toolRegistry.js";

const router = Router();

router.get(
  "/",
  asyncHandler(async (_req, res) => {
    res.json({ success: true, tools: listToolNames() });
  })
);

router.post(
  "/:name",
  asyncHandler(async (req, res) => {
    const result = await invokeTool(req.params.name, req.body || {});
    res.status(200).json(result);
  })
);

export default router;
