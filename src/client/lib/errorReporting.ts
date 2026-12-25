// Reports errors in the browser (including React crashes) to Sentry.
// Imported first in main.tsx, so it's listening before any other code runs.
// Without VITE_SENTRY_DSN (local development) nothing is sent.
// The DSN is public by design: it can only send errors, not read them.
import * as Sentry from "@sentry/react";

const dsn = import.meta.env.VITE_SENTRY_DSN;

if (dsn) {
  Sentry.init({
    dsn,
    // Vercel sets these at build time: "production" or "preview", and the
    // deployed commit.
    environment: import.meta.env.VITE_VERCEL_ENV ?? "development",
    release: import.meta.env.VITE_VERCEL_GIT_COMMIT_SHA,
    // Sentry catches any error no code handled. React 19 passes render crashes
    // to the browser's global error handler too, so those are caught as well.
    //
    // Only report errors from our own scripts, not from browser extensions or
    // other sites' code, so random noise doesn't become GitHub issues.
    allowUrls: [window.location.origin],
    // Send the error and its stack trace, and nothing about the people using
    // PayPilot. Sentry collects each of these by default, so each one is
    // turned off here. `satisfies` makes the build fail when a Sentry update
    // adds a new kind of data, so we decide on it first.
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
