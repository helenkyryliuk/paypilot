// Tool: list_payment_links
// Answers questions like "What links do I have?" and "Which one earns the
// most?".
//
// Data: GET /api/payment-links (already exists). It returns every link, newest
// first, each with totalPayments and revenue (successful payments only).
// Amounts are in cents.
import type { McpServer } from "@modelcontextprotocol/server";
import { apiGet } from "../api.js";
import type { PaymentLink } from "../../shared/types.js";

export function registerListPaymentLinks(server: McpServer): void {
  server.registerTool(
    "list_payment_links",
    {
      description: `Returns a list of payment links with all time totalPayments and revenue (successful payments only). Amounts are in cents. Answers questions: Which link earns the most? How many sales each product has? For a period, use get_revenue_summary.`,
    },
    async () => {
      const response = await apiGet<PaymentLink[]>("/api/payment-links");
      const list = response.map(
        ({
          productName,
          slug,
          amount,
          currency,
          isActive,
          totalPayments,
          revenue,
        }) => ({
          productName,
          slug,
          amount,
          currency,
          isActive,
          totalPayments,
          revenue,
        }),
      );

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(list),
          },
        ],
      };
    },
  );
}
