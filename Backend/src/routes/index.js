import { Router } from "express";
import chatRoutes from "./chat.routes.js";
import toolRoutes from "./tool.routes.js";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ success: true, status: "ok", service: "ai-wealth-backend" });
});

router.use("/chat", chatRoutes);
router.use("/tools", toolRoutes);

export default router;
