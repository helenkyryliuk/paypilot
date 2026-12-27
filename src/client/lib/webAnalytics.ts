// Vercel Web Analytics counts page visits. This runs before each visit is
// sent, and keeps only the page's address.
import type { BeforeSendEvent } from "@vercel/analytics/react";

// After a payment, the success page's address holds the payment's ID (and
// sometimes Stripe's client secret) after the "?". Neither may leave PayPilot,
// so everything after the path is removed.
export function removeUrlDetails(event: BeforeSendEvent): BeforeSendEvent {
  const { origin, pathname } = new URL(event.url);

  return { ...event, url: origin + pathname };
}
