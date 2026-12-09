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
      description: `Returns a list of payment links with all time totalPayments and revenue (successful payments only). Amounts are in cents. Answers  questions: Which link earns the most? How many sales each product has? Which link brought the highest revenue? Which link brought the lowest revenue? Which links are most popular? Which links are least popular? Which links are revenue generators? It can't answer "this month" or questions about a period.`,
    },
    async () => {
      const response = await apiGet<PaymentLink[]>("/api/payment-links");

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              response.map(
                ({
                  productName,
                  slug,
                  amount,
                  currency,
                  isActive,
                  totalPayments,
                  revenue,
                }) => {
                  return {
                    productName,
                    slug,
                    amount,
                    currency,
                    isActive,
                    totalPayments,
                    revenue,
                  };
                },
              ),
            ),
          },
        ],
      };
    },
  );
}
