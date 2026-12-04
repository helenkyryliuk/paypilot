// How the MCP tools read PayPilot data: through the same REST API the
// dashboard uses, never straight from the database. So the API's checks (for
// example "Currency is required") also protect calls an AI makes.
//
// PAYPILOT_API_URL picks which PayPilot to talk to. The default is the local
// app (`npm run dev`); set it to the live site's address to use live data.
const API_URL = process.env.PAYPILOT_API_URL ?? "http://localhost:5000";

// GETs a path such as "/api/payment-links" and returns the JSON body.
// Errors are thrown with a message the AI can pass on to the user. The MCP
// SDK turns a thrown error into a tool result marked as an error.
export async function apiGet<T>(path: string): Promise<T> {
  let response: Response;

  try {
    response = await fetch(new URL(path, API_URL));
  } catch {
    // fetch only throws when there's no answer at all (wrong address, or the
    // app isn't running). Its own message is just "fetch failed".
    throw new Error(
      `Can't reach the PayPilot API at ${API_URL}. Is the app running (npm run dev)?`,
    );
  }

  if (!response.ok) {
    // The API sends errors as { message: "..." }, so pass that message on.
    const body = (await response.json().catch(() => undefined)) as
      | { message?: string }
      | undefined;

    throw new Error(
      `PayPilot API error ${response.status}: ${body?.message ?? response.statusText}`,
    );
  }

  return (await response.json()) as T;
}
