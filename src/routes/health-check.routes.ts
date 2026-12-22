
import { Router } from "express";
import { AppDataSource } from "../config/database.config";

const router = Router();

router.get("/health", async (_req, res) => {
  try {
    await AppDataSource.query("SELECT 1");

    res.json({ status: "ok" });
  } catch {
    res.status(503).json({
      status: "database-tidak-siap",
    });
  }
});

export default router;
