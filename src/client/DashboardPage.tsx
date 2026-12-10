import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar.tsx";
import { RevenueOverview } from "./dashboard/RevenueOverview.tsx";
import { TopLinks } from "./dashboard/TopLinks.tsx";
import { RecentPayments } from "./dashboard/RecentPayments.tsx";
import { periodRanges } from "./dashboard/format.ts";
import { getPaymentLinks } from "../api/paymentLinks.api.ts";
import {
  getDailyRevenue,
  getRecentPayments,
  getRevenueByLink,
  getRevenueSummary,
} from "../api/analytics.api.ts";
import { isDemoMode } from "./lib/featureFlags.ts";
import type {
  DailyRevenue,
  PaymentLink,
  PaymentsList,
  RevenueByLink,
  RevenueSummary,
} from "../shared/types.ts";
import "./DashboardPage.css";

const RANGE_OPTIONS = [7, 30, 90] as const;
type RangeDays = (typeof RANGE_OPTIONS)[number];

const RECENT_PAYMENTS_SHOWN = 6;
const LOAD_ERROR = "Unable to load your dashboard. Please try again.";

// Everything that follows the date range.
interface PeriodData {
  current: RevenueSummary;
  previous: RevenueSummary;
  daily: DailyRevenue;
  // The period before, day by day, for the dashed line on the chart.
  previousDaily: DailyRevenue;
  byLink: RevenueByLink;
}

// Everything that doesn't depend on the date range.
interface OverviewData {
  paymentLinks: PaymentLink[];
  recentPayments: PaymentsList;
}

// The seller's home page: revenue compared with the period before, the
// latest payments and the best-selling links. The full links table is on
// Payment Links.
export function DashboardPage() {
  const location = useLocation();
  // 90 days by default: the demo's sample payments cover the 90 days before
  // they were added, so a shorter default could look empty.
  const [days, setDays] = useState<RangeDays>(90);
  const [period, setPeriod] = useState<PeriodData | null>(null);
  const [isPeriodLoading, setIsPeriodLoading] = useState(true);
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      getPaymentLinks(),
      getRecentPayments(RECENT_PAYMENTS_SHOWN),
    ])
      .then(([paymentLinks, recentPayments]) =>
        setOverview({ paymentLinks, recentPayments }),
      )
      .catch((err) => {
        console.error("Failed to load the dashboard:", err);
        setError(LOAD_ERROR);
      });
  }, []);

  useEffect(() => {
    // If the range changes again before these answers arrive, they're for a
    // range that's no longer shown, so they're ignored.
    let isCurrentRange = true;
    const { current, previous } = periodRanges(days);

    Promise.all([
      getRevenueSummary(current),
      getRevenueSummary(previous),
      getDailyRevenue(current),
      getDailyRevenue(previous),
      getRevenueByLink(current),
    ])
      .then(([currentSummary, previousSummary, daily, previousDaily, byLink]) => {
        if (isCurrentRange) {
          setPeriod({
            current: currentSummary,
            previous: previousSummary,
            daily,
            previousDaily,
            byLink,
          });
        }
      })
      .catch((err) => {
        if (isCurrentRange) {
          console.error("Failed to load the dashboard totals:", err);
          setError(LOAD_ERROR);
        }
      })
      .finally(() => {
        if (isCurrentRange) {
          setIsPeriodLoading(false);
        }
      });

    return () => {
      isCurrentRange = false;
    };
  }, [days]);

  function handleRangeChange(newDays: RangeDays) {
    if (newDays !== days) {
      setIsPeriodLoading(true);
      setDays(newDays);
    }
  }

  const hasNoLinks = overview?.paymentLinks.length === 0;
  const activeLinks = overview?.paymentLinks.filter((link) => link.isActive);

  return (
    <SidebarProvider>
      <AppSidebar pathname={location.pathname} />
      <SidebarInset>
        <main className="dashboard flex flex-col gap-5 p-4 sm:p-7">
          <section className="dash-hero flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
            <div className="min-w-0">
              <h1 className="dash-title">
                Your sales <span className="text-gradient">overview</span>
              </h1>
              <p className="mt-2">
                Revenue and payments across all your links, in New Zealand
                time.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 xl:shrink-0">
              <RangePicker value={days} onChange={handleRangeChange} />
              <Link to="/create-payment" className="dash-button">
                <Plus className="size-4" aria-hidden="true" /> Create link
              </Link>
            </div>
          </section>

          {isDemoMode && (
            <p className="dash-demo">
              <strong>You're viewing the PayPilot demo.</strong> The numbers
              come from sample payments. Create a payment link and pay it with
              Stripe's test card 4242 4242 4242 4242.
            </p>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertTitle>Something went wrong</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {hasNoLinks ? (
            <Card className="w-full sm:max-w-md">
              <CardHeader>
                <CardTitle>No payment links yet</CardTitle>
                <CardDescription>
                  Create your first payment link and share it with your
                  customers. Your sales will show up here.
                </CardDescription>
              </CardHeader>
              <CardFooter>
                <Link to="/create-payment" className={buttonVariants()}>
                  <Plus /> Create payment link
                </Link>
              </CardFooter>
            </Card>
          ) : (
            // Faded while a new range loads, so the old numbers don't look
            // like the new ones.
            <div
              className={`flex flex-col gap-5 transition-opacity ${
                isPeriodLoading && period ? "opacity-60" : ""
              }`}
              aria-busy={isPeriodLoading}
            >
              <RevenueOverview
                period={period}
                days={days}
                activeLinks={activeLinks?.length}
                totalLinks={overview?.paymentLinks.length}
              />

              {/* Side by side from 1280px: 3/5 for payments, 2/5 for links. */}
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
                <RecentPayments
                  recentPayments={overview?.recentPayments ?? null}
                />
                <TopLinks byLink={period?.byLink ?? null} days={days} />
              </div>
            </div>
          )}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}

interface RangePickerProps {
  value: RangeDays;
  onChange: (days: RangeDays) => void;
}

// "7 days | 30 days | 90 days", with the chosen one filled in.
function RangePicker({ value, onChange }: RangePickerProps) {
  return (
    <div className="dash-range" role="group" aria-label="Date range">
      {RANGE_OPTIONS.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === value}
          onClick={() => onChange(option)}
        >
          {option} days
        </button>
      ))}
    </div>
  );
}
