// Read-only questions about payments over time. Used by the MCP tools in
// src/mcp/, and available to the Analytics page.
import { Router } from "express";
import {
  getPayments,
  getRevenueSummary,
} from "../controllers/analytics.controller.js";

const router = Router();

router.get("/revenue", getRevenueSummary);
router.get("/payments", getPayments);

export default router;
