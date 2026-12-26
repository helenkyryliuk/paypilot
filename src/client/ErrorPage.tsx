import { useState } from "react";
import { useRouteError } from "react-router";

// What browsers say when a file the page needs can't be downloaded: Chrome,
// Firefox and Safari, then Vite's message for a missing stylesheet.
const LOAD_FAILURE =
  /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Unable to preload CSS/i;

// Replaces the page when it crashes, instead of React Router's raw
// "Unexpected Application Error!" screen. The usual cause is the internet
// dropping before part of the page has downloaded. It must work without
// internet, so everything it shows, the drawing included, is in the main
// bundle.
export function ErrorPage() {
  const error = useRouteError();
  const isLoadFailure =
    error instanceof Error && LOAD_FAILURE.test(error.message);
  const [status, setStatus] = useState<"idle" | "checking" | "offline">("idle");

  // Reloading without internet would swap this page for the browser's own
  // error page, so first check that PayPilot can be reached.
  async function handleTryAgain() {
    setStatus("checking");
    try {
      await fetch("/", { method: "HEAD", cache: "no-store" });
    } catch {
      setStatus("offline");
      return;
    }
    window.location.reload();
  }

  return (
    <main className="flex min-h-svh flex-col items-center justify-center bg-white px-6 py-12 text-center text-base text-[var(--ink-muted)]">
      <UnpluggedDrawing />
      <h1>
        {isLoadFailure ? "Connection lost" : "Something went wrong"}
      </h1>
      <p className="max-w-md">
        {isLoadFailure
          ? "PayPilot couldn't load this page. Check your internet connection, then try again."
          : "PayPilot ran into a problem showing this page. Please try again."}
      </p>
      <button
        type="button"
        onClick={handleTryAgain}
        aria-disabled={status === "checking"}
        className="mt-6 rounded-lg bg-[var(--button)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--button-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--button)]"
      >
        {status === "checking" ? "Checking…" : "Try again"}
      </button>
      {/* Always on the page, so screen readers announce the text when it
          appears. */}
      <p role="status" className="mt-4 min-h-6 text-sm">
        {status === "offline" &&
          "Still no connection. Try again when you're back online."}
      </p>
    </main>
  );
}

// A plug pulled out of its socket, in the brand colours. Decorative: the
// heading says the same thing in words.
function UnpluggedDrawing() {
  return (
    <svg
      viewBox="0 0 320 180"
      className="w-full max-w-xs"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="unplugged-brand"
          x1="0"
          y1="0"
          x2="320"
          y2="0"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="var(--brand-green)" />
          <stop offset="0.5" stopColor="var(--brand-teal)" />
          <stop offset="1" stopColor="var(--brand-blue)" />
        </linearGradient>
      </defs>

      <ellipse cx="160" cy="92" rx="118" ry="80" fill="var(--surface)" />

      {/* The two loose cables. */}
      <g stroke="url(#unplugged-brand)" strokeWidth="7">
        <path d="M4 138C38 138 28 90 72 90" />
        <path d="M316 42C282 42 292 90 248 90" />
      </g>

      {/* The plug and its two pins. */}
      <g stroke="var(--button)" strokeWidth="7">
        <path d="M126 78H142M126 102H142" />
      </g>
      <path
        d="M126 62V118H100A28 28 0 0 1 100 62Z"
        fill="url(#unplugged-brand)"
      />

      {/* The socket and its two holes. */}
      <path
        d="M194 62V118H220A28 28 0 0 0 220 62Z"
        fill="url(#unplugged-brand)"
      />
      <g stroke="#fff" strokeWidth="6">
        <path d="M203 78H212M203 102H212" />
      </g>

      {/* Sparks in the gap. */}
      <g stroke="var(--brand-teal)" strokeWidth="5">
        <path d="M168 50V34M152 54L143 41M184 54L193 41" />
        <path d="M168 130V146M152 126L143 139M184 126L193 139" />
      </g>
    </svg>
  );
}
