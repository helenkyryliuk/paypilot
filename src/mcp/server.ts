// PayPilot's MCP server. It gives an AI app (Claude Code, Claude Desktop)
// tools to answer questions about your payment links, such as "Which link
// earns the most?".
//
// The AI app starts this file itself (see .mcp.json) and talks to it over
// stdin and stdout. So never use console.log in the MCP code: anything else
// printed to stdout breaks the connection. console.error is safe for logs.
import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { registerListPaymentLinks } from "./tools/listPaymentLinks.js";
import { registerGetRevenueSummary } from "./tools/getRevenueSummary.js";

// serveStdio calls this to create the server for a connection.
function createServer(): McpServer {
  const server = new McpServer(
    // How the server introduces itself to the AI app.
    { name: "paypilot", version: "0.1.0" },
    // This server offers tools (not resources or prompts).
    { capabilities: { tools: {} } },
  );

  // Each tool lives in its own file under tools/ and registers itself here.
  registerListPaymentLinks(server);
  registerGetRevenueSummary(server);

  return server;
}

serveStdio(createServer);
