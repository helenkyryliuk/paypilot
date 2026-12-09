// Tool: list_payment_links
// Answers questions like "What links do I have?" and "Which one earns the
// most?".
//
// Data: GET /api/payment-links (already exists). It returns every link, newest
// first, each with totalPayments and revenue (successful payments only).
// Amounts are in cents.
import type { McpServer } from "@modelcontextprotocol/server";
import { apiGet } from "../api.js";
import type { RevenueSummary } from "../../shared/types.js";
import * as z from "zod/v4";

export function registerListPaymentLinks(server: McpServer): void {
  server.registerTool(
    "get_revenue_summary",
    {
      description: `Returns revenue from successful payments between two dates. With no dates, it covers all time. Amounts are in cents. Answers questions: What the revenue summary this month? What was the revenue this year?`,
      inputSchema: z.object({
        from: z.iso.date().optional().describe("..."),
        to: z.iso.date().optional().describe("..."),
        link: z.string().optional().describe("..."),
      }),
    },
    async () => {
      const response = await apiGet<RevenueSummary>("/api/analytics/revenue");

      return {
        content: [
          {
            type: "text",
            text: String(response),
          },
        ],
      };
    },
  );
}
