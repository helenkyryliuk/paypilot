// Sends server errors to Rollbar, which opens a GitHub issue for each new one.
// Without ROLLBAR_SERVER_TOKEN (local development) nothing is sent: errors are
// only logged to the console, as before.
import Rollbar from "rollbar";
import type { NextFunction, Request, Response } from "express";

const accessToken = process.env.ROLLBAR_SERVER_TOKEN;

// Never wait longer than this for Rollbar, so a slow Rollbar can't slow down
// every error response.
const REPORT_TIMEOUT_MS = 2000;

export const rollbar = new Rollbar({
  accessToken,
  enabled: Boolean(accessToken),
  // Vercel sets these: "production" or "preview", and the deployed commit, so
  // each error links to the exact code that was running.
  environment: process.env.VERCEL_ENV ?? "development",
  codeVersion: process.env.VERCEL_GIT_COMMIT_SHA,
  // Also report crashes that no code caught.
  captureUncaught: true,
  captureUnhandledRejections: true,
});

// Logs the error, reports it to Rollbar and waits until the report is sent.
// Waiting matters on Vercel: the function can be paused as soon as the
// response goes out, so a report still "in flight" could be lost.
// Call it with `await` before sending the error response.
export function reportError(
  message: string,
  error: unknown,
  // Only the parts Rollbar reads, so any route's request fits, whatever
  // body type it declares.
  request?: Pick<Request, "method" | "url" | "headers" | "body">,
): Promise<void> {
  console.error(message, error);

  if (!accessToken) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    const timeout = setTimeout(resolve, REPORT_TIMEOUT_MS);

    // Rollbar works out what each argument is: the message, the error, and
    // the request (its URL, method, headers and body give the issue context).
    // The last argument runs once Rollbar has the report.
    rollbar.error(message, error as Error, request, () => {
      clearTimeout(timeout);
      resolve();
    });
  });
}

// The last middleware in app.ts. Express 5 sends any error a route throws (or
// passes to next()) here. Most routes catch their own errors and call
// reportError() instead, so this is the safety net for everything else.
export async function errorHandler(
  error: unknown,
  request: Request,
  // Unused, but Express only treats a middleware with all four parameters as
  // an error handler.
  _response: Response,
  next: NextFunction,
): Promise<void> {
  // Errors such as invalid JSON in a request carry a 4xx status: the client
  // sent a bad request, so there is nothing in our code to fix.
  const status = (error as { status?: number } | undefined)?.status ?? 500;

  if (status >= 500) {
    await reportError("Unhandled API error:", error, request);
  }

  // Express's built-in handler sends the response with the right status.
  next(error);
}
