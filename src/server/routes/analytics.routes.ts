// Read-only questions about payments over time. Used by the MCP tools in
// src/mcp/ and by the dashboard.
import { Router } from "express";
import {
  getDailyRevenue,
  getPayments,
  getRevenueByLink,
  getRevenueSummary,
} from "../controllers/analytics.controller.js";

const router = Router();

router.get("/revenue", getRevenueSummary);
router.get("/revenue/daily", getDailyRevenue);
router.get("/revenue/by-link", getRevenueByLink);
router.get("/payments", getPayments);

export default router;
