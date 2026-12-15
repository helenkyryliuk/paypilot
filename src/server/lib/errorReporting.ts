// Sends server errors to Sentry. Without SENTRY_DSN (local development)
// nothing is sent: errors are only logged to the console, as before.
import * as Sentry from "@sentry/node";
import type { NextFunction, Request, Response } from "express";

const dsn = process.env.SENTRY_DSN;

// Never wait longer than this for Sentry, so a slow Sentry can't slow down
// every error response.
const REPORT_TIMEOUT_MS = 2000;

if (dsn) {
  Sentry.init({
    dsn,
    // Vercel sets these: "production" or "preview", and the deployed commit, so
    // each error links to the exact code that was running.
    environment: process.env.VERCEL_ENV ?? "development",
    release: process.env.VERCEL_GIT_COMMIT_SHA,
    // Sentry also reports crashes that no code caught (uncaught exceptions and
    // unhandled promise rejections) on its own.
    //
    // Send the error, its stack trace and our own source lines around it, and
    // nothing about the people using PayPilot. Sentry collects each of these by
    // default, so each one is turned off here. `satisfies` makes the build fail
    // when a Sentry update adds a new kind of data, so we decide on it first.
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
      graphQL: { document: false, variables: false },
      genAI: { inputs: false, outputs: false },
      mcp: { inputs: false, outputs: false },
      databaseQueryData: false,
      queues: false,
      stackFrameVariables: false,
      frameContextLines: 5,
    } satisfies Sentry.ExhaustiveDataCollection,
  });
}

// Logs the error, reports it to Sentry and waits until the report is sent.
// Waiting matters on Vercel: the function can be paused as soon as the
// response goes out, so a report still "in flight" could be lost.
// Call it with `await` before sending the error response.
export async function reportError(
  message: string,
  error: unknown,
  // Only the method and path. Never the headers or the body: they can hold
  // cookies, tokens or a buyer's details.
  request?: Pick<Request, "method" | "originalUrl">,
): Promise<void> {
  console.error(message, error);

  if (!dsn) {
    return;
  }

  Sentry.captureException(error, {
    // Our own description of what failed, e.g. "Create payment link error:".
    extra: { message },
    // The request that failed, without its query string.
    tags: request
      ? { method: request.method, path: request.originalUrl.split("?")[0] }
      : undefined,
  });

  await Sentry.flush(REPORT_TIMEOUT_MS);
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
