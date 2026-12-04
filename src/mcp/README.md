# PayPilot MCP server

An [MCP](https://modelcontextprotocol.io) server that gives an AI app tools to
answer questions about your PayPilot payment links, such as "Which link earns
the most?".

The tools read data through PayPilot's REST API (`api.ts`), not straight from
the database, so the API's checks protect what an AI does too.

## Use it from Claude Code

1. Start PayPilot: `npm run dev`.
2. In another terminal, start Claude Code from the project folder: `claude`.
   It finds the server in `.mcp.json` and asks once whether to allow it.
3. Type `/mcp` to check that `paypilot` is connected, then ask a question.

To use the live site's data instead of your local app, set `PAYPILOT_API_URL`
before starting Claude Code (PowerShell):

```powershell
$env:PAYPILOT_API_URL = "https://paypilot-gamma.vercel.app"
claude
```

## Try the tools by hand

The MCP Inspector opens a page in your browser where you can call each tool
and see exactly what it returns:

```bash
npx @modelcontextprotocol/inspector node --import tsx src/mcp/server.ts
```

## Rules for this folder

- **Never use `console.log` here.** The AI app talks to the server over
  stdin and stdout, so anything else printed to stdout breaks the connection.
  Use `console.error` to log.
- **One tool per file** in `tools/`, registered in `server.ts`.
- **Throw an error** when a tool can't do its job. The SDK sends the message
  back to the AI as an error result, so make the message clear.
