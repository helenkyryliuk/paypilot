// Reports errors in the browser (including React crashes) to Rollbar.
// Imported first in main.tsx, so it's listening before any other code runs.
// Without VITE_ROLLBAR_CLIENT_TOKEN (local development) nothing is sent.
// This token is public by design: it can only send errors, not read them.
import Rollbar from "rollbar";

const accessToken = import.meta.env.VITE_ROLLBAR_CLIENT_TOKEN;

export const rollbar = new Rollbar({
  accessToken,
  enabled: Boolean(accessToken),
  // Catches any error no code handled. React 19 passes render crashes to the
  // browser's global error handler too, so those are caught here as well.
  captureUncaught: true,
  captureUnhandledRejections: true,
  // Only report errors from our own scripts, not from browser extensions or
  // other sites' code, so random noise doesn't become GitHub issues.
  hostSafeList: [window.location.host],
  payload: {
    // Vercel sets these at build time: "production" or "preview", and the
    // deployed commit.
    environment: import.meta.env.VITE_VERCEL_ENV ?? "development",
    client: {
      javascript: {
        code_version: import.meta.env.VITE_VERCEL_GIT_COMMIT_SHA,
        // Lets Rollbar turn the minified stack trace back into our source
        // files and lines, using the source maps the build publishes.
        source_map_enabled: true,
        guess_uncaught_frames: true,
      },
    },
  },
});
