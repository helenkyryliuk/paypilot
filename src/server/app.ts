// The Express app itself: middleware and routes, but no `listen()`.
// - Locally, src/server/main.ts imports it and starts a server with vite-express.
// - On Vercel, api/index.ts imports it and Vercel runs it as a serverless function.
import "dotenv/config";
import express from "express";
import Stripe from "stripe";
import { prisma } from "./lib/prisma.js";
import { errorHandler, reportError } from "./lib/errorReporting.js";
import paymentLinkRoutes from "./routes/paymentLinks.routes.js";
import analyticsRoutes from "./routes/analytics.routes.js";
import { handlePaymentIntentSucceeded } from "./controllers/payments.controller.js";

const app = express();

const secretKey = process.env.STRIPE_SECRET_KEY;

if (!secretKey) {
  throw new Error(
    "❌ CRITICAL: STRIPE_SECRET_KEY is missing from your .env file!",
  );
}

const stripe = new Stripe(secretKey);
// If you are testing with the CLI, find the secret by running 'stripe listen'.
// If you are using an endpoint defined with the API or dashboard, look in
// your webhook settings at https://dashboard.stripe.com/webhooks.
//
// Don't include webhook secrets in code.
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

app.post(
  "/api/payments/webhook",
  express.raw({ type: "application/json" }),
  async (request, response) => {
    let event = request.body;

    if (!endpointSecret) {
      console.error("STRIPE_WEBHOOK_SECRET is not configured");

      return response.status(500).send("Webhook secret is not configured");
    }

    const signature = request.headers["stripe-signature"];

    if (!signature) {
      return response.status(400).send("Missing Stripe signature header");
    }

    try {
      event = stripe.webhooks.constructEvent(
        request.body,
        signature!,
        endpointSecret,
      );
    } catch (err) {
      console.log("⚠️ Webhook signature verification failed.", err);

      return response.sendStatus(400);
    }

    try {
      switch (event.type) {
        case "payment_intent.succeeded": {
          const paymentIntent = event.data.object as Stripe.PaymentIntent;

          console.log(
            `PaymentIntent for ${paymentIntent.amount} was successful!`,
          );

          await handlePaymentIntentSucceeded(paymentIntent);

          break;
        }

        default:
          console.log(`Unhandled event type ${event.type}`);
      }

      response.sendStatus(200);
    } catch (error) {
      console.error("Webhook processing failed:", error);

      response.sendStatus(500);
    }
  },
);

app.use(express.json()); // Essential to read incoming JSON if needed

app.use("/api/payment-links", paymentLinkRoutes);
app.use("/api/analytics", analyticsRoutes);

app.get("/api/health/db", async (request, response) => {
  try {
    const userCount = await prisma.user.count();

    response.json({
      success: true,
      database: "connected",
      userCount,
    });
  } catch (error) {
    await reportError("Database health check failed:", error, request);

    response.status(500).json({
      success: false,
      database: "disconnected",
    });
  }
});

// Must stay last: it handles errors from every route above.
app.use(errorHandler);

export default app;
