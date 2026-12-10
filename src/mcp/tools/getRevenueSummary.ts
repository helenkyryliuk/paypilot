// Tool: get_revenue_summary
// Answers questions like "How much did I earn in November?" and "How much did
// Portfolio Review make this year?".
//
// Data: GET /api/analytics/revenue. It returns the revenue from successful
// payments between two dates (all time without dates), optionally for one
// link, with the filters it used. Amounts are in cents.
import type { McpServer } from "@modelcontextprotocol/server";
import { apiGet } from "../api.js";
import type { RevenueSummary } from "../../shared/types.js";
import * as z from "zod";

export function registerGetRevenueSummary(server: McpServer): void {
  server.registerTool(
    "get_revenue_summary",
    {
      description: `Returns revenue from successful payments between two dates. With no dates, it covers all time. Amounts are in cents. Answers questions: What was my revenue this month? For one link, pass its slug from list_payment_links.`,

      inputSchema: z.object({
        from: z.iso
          .date()
          .optional()
          .describe(
            "First day to include, as YYYY-MM-DD (for example 2026-11-01), in New Zealand time. Leave out to start from the first payment.",
          ),
        to: z.iso
          .date()
          .optional()
          .describe(
            "Last day to include, as YYYY-MM-DD. This whole day is included. Leave out to go up to today.",
          ),
        link: z
          .string()
          .optional()
          .describe(
            "Slug of one payment link (for example portfolio-review), to get that link's revenue only. Get slugs from list_payment_links. Leave out for all links together.",
          ),
      }),
    },

    async ({ from, to, link }) => {
      const params = new URLSearchParams();
      if (from) params.set("from", from);
      if (to) params.set("to", to);
      if (link) params.set("link", link);

      const response = await apiGet<RevenueSummary>(
        `/api/analytics/revenue?${params}`,
      );

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(response),
          },
        ],
      };
    },
  );
}
