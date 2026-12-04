// Tool: list_payment_links
// Answers questions like "What links do I have?" and "Which one earns the
// most?".
//
// Data: GET /api/payment-links (already exists). It returns every link, newest
// first, each with totalPayments and revenue (successful payments only).
// Amounts are in cents.
import type { McpServer } from "@modelcontextprotocol/server";

export function registerListPaymentLinks(server: McpServer): void {
  server.registerTool(
    "list_payment_links",
    {
      // TODO(Helen): write the description. Together with the name, it's
      // all the AI reads to decide when to call this tool.
      description: "TODO",
    },
    async () => {
      // TODO(Helen): fetch the links with apiGet from ../api.js, and return
      // them as the tool result.
      throw new Error("list_payment_links is not written yet");
    },
  );
}
