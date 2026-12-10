import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { CreditCard, Link2, Plus, ReceiptText, Wallet } from "lucide-react";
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
import { ChangeVsPrevious, StatTile } from "./dashboard/StatTile.tsx";
import { RevenueChart } from "./dashboard/RevenueChart.tsx";
import { RevenueByLinkList } from "./dashboard/RevenueByLinkList.tsx";
import { RecentPayments } from "./dashboard/RecentPayments.tsx";
import { formatMoney, periodRanges } from "./dashboard/format.ts";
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

const RECENT_PAYMENTS_SHOWN = 8;
const LOAD_ERROR = "Unable to load your dashboard. Please try again.";

// Everything that follows the date range.
interface PeriodData {
  current: RevenueSummary;
  previous: RevenueSummary;
  daily: DailyRevenue;
  byLink: RevenueByLink;
}

// Everything that doesn't depend on the date range.
interface OverviewData {
  paymentLinks: PaymentLink[];
  recentPayments: PaymentsList;
}

// The seller's home page: headline numbers, revenue per day, the best-selling
// links and the latest payments. The full links table is on Payment Links.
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
      getRevenueByLink(current),
    ])
      .then(([currentSummary, previousSummary, daily, byLink]) => {
        if (isCurrentRange) {
          setPeriod({
            current: currentSummary,
            previous: previousSummary,
            daily,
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
          <section className="dash-hero lp-hero-glow flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="lp-eyebrow">Dashboard</p>
              <h1 className="dash-title">
                Your sales <span className="text-gradient">at a glance</span>
              </h1>
              <p className="mt-2 max-w-xl">
                Revenue and payments across all your links, in New Zealand
                time.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <RangePicker value={days} onChange={handleRangeChange} />
              <Link to="/create-payment" className="dash-button">
                <Plus className="size-4" aria-hidden="true" /> Create link
              </Link>
            </div>
          </section>

          {isDemoMode && (
            <Alert>
              <AlertTitle>You're viewing the PayPilot demo</AlertTitle>
              <AlertDescription>
                The numbers come from sample payments. Create a payment link and
                pay it with Stripe's test card 4242 4242 4242 4242.
              </AlertDescription>
            </Alert>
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
              <section
                aria-label="Totals"
                className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
              >
                <StatTile
                  label="Revenue"
                  icon={Wallet}
                  value={period ? formatMoney(period.current.revenue) : undefined}
                  footer={
                    period && (
                      <ChangeVsPrevious
                        current={period.current.revenue}
                        previous={period.previous.revenue}
                        days={days}
                        format={formatMoney}
                      />
                    )
                  }
                />
                <StatTile
                  label="Successful payments"
                  icon={CreditCard}
                  value={period ? String(period.current.payments) : undefined}
                  footer={
                    period && (
                      <ChangeVsPrevious
                        current={period.current.payments}
                        previous={period.previous.payments}
                        days={days}
                      />
                    )
                  }
                />
                <StatTile
                  label="Average payment"
                  icon={ReceiptText}
                  value={
                    period
                      ? formatMoney(period.current.averagePayment)
                      : undefined
                  }
                  footer={
                    period && (
                      <ChangeVsPrevious
                        current={period.current.averagePayment}
                        previous={period.previous.averagePayment}
                        days={days}
                        format={formatMoney}
                      />
                    )
                  }
                />
                <StatTile
                  label="Active links"
                  icon={Link2}
                  value={activeLinks && String(activeLinks.length)}
                  footer={
                    overview &&
                    `of ${overview.paymentLinks.length} payment links`
                  }
                />
              </section>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <RevenueChart daily={period?.daily ?? null} days={days} />
                <RevenueByLinkList byLink={period?.byLink ?? null} />
              </div>

              <RecentPayments
                recentPayments={overview?.recentPayments ?? null}
              />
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
