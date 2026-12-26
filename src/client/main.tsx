// First, so it can report errors from everything below.
import "./lib/errorReporting.ts";
import React from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, Navigate } from "react-router";
import type { RouteObject } from "react-router";
import { RouterProvider } from "react-router/dom";
import "./index.css";
import { CreatePaymentPage } from "./CreatePaymentPage.tsx";
import { DashboardPage } from "./DashboardPage.tsx";
import { PaymentLinksPage } from "./PaymentLinksPage.tsx";
import { AnalyticsPage } from "./AnalyticsPage.tsx";
import { LandingPage } from "./LandingPage.tsx";
import { ErrorPage } from "./ErrorPage.tsx";
import { RootLayout } from "./RootLayout.tsx";
import { PublicPaymentPage } from "./payment/PublicPaymentPage.tsx";
import { PaymentSuccessPage } from "./payment/PaymentSuccessPage.tsx";
import { isAppEnabled } from "./lib/featureFlags.ts";

// While the app is off (see lib/featureFlags.ts), production serves only the
// landing page and every other address redirects to it.
const appRoutes: RouteObject[] = [
  {
    path: "/dashboard",
    element: <DashboardPage />,
  },
  {
    path: "/payment-links",
    element: <PaymentLinksPage />,
  },
  {
    path: "/create-payment",
    element: <CreatePaymentPage />,
  },
  {
    path: "/pay/:slug",
    element: <PublicPaymentPage />,
  },
  {
    path: "/analytics",
    element: <AnalyticsPage />,
  },
  {
    path: "/pay/:slug/success",
    element: <PaymentSuccessPage />,
  },
];

const router = createBrowserRouter([
  {
    element: <RootLayout />,
    // Shown in place of any page that crashes or can't finish loading.
    errorElement: <ErrorPage />,
    children: [
      {
        path: "/",
        element: <LandingPage />,
      },
      ...(isAppEnabled ? appRoutes : []),
      // Any unknown address (or an app page while the app is off) goes home.
      {
        path: "*",
        element: <Navigate to="/" replace />,
      },
    ],
  },
]);

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>,
);
