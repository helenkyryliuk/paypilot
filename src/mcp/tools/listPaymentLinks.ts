// Tool: list_payment_links
// Answers questions like "What links do I have?" and "Which one earns the
// most?".
//
// Data: GET /api/payment-links (already exists). It returns every link, newest
// first, each with totalPayments and revenue (successful payments only).
// Amounts are in cents.
import type { McpServer } from "@modelcontextprotocol/server";
import { apiGet } from "../api.ts";
import type { PaymentLink } from "../../shared/types.ts";

export function registerListPaymentLinks(server: McpServer): void {
  server.registerTool(
    "list_payment_links",
    {
      // TODO(Helen): write the description. Together with the name, it's
      // all the AI reads to decide when to call this tool.
      description:
        "list_payment_links returns a list of payment links with newest first order each with totalPayments and revenue (successful payments only). Amounts are in cents.",
    },
    async () => {
      // TODO(Helen): fetch the links with apiGet from ../api.js, and return
      // them as the tool result.

      const response = await apiGet<PaymentLink[]>("api/payment-links");

      return { content: [{ type: "text", text: response.join("\n") }] };
      throw new Error("list_payment_links is not written yet");
    },
  );
}
