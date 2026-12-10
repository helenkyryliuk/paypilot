import { lazy, Suspense, type ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import type { DailyRevenue, RevenueSummary } from "../../shared/types.ts";
import { ChangeVsPrevious } from "./ChangeVsPrevious.tsx";
import { formatMoney } from "./format.ts";

// The chart comes in a separate file that's downloaded only when this card
// first shows (see RunningTotalChart.tsx for why).
const RunningTotalChart = lazy(() => import("./RunningTotalChart.tsx"));

interface RevenueOverviewProps {
  // Null while loading.
  period: {
    current: RevenueSummary;
    previous: RevenueSummary;
    daily: DailyRevenue;
    previousDaily: DailyRevenue;
  } | null;
  days: number;
  // Undefined while loading.
  activeLinks: number | undefined;
  totalLinks: number | undefined;
}

// The big Revenue card: the period's revenue in large type, a chart of how
// it built up compared with the period before, and three more numbers in a
// strip along the bottom.
export function RevenueOverview({
  period,
  days,
  activeLinks,
  totalLinks,
}: RevenueOverviewProps) {
  const loading = <Skeleton className="size-full" />;

  return (
    <section className="dash-card overflow-hidden">
      <div className="p-5 pb-0 sm:p-7 sm:pb-0">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="dash-card-title">Revenue</h2>
            {period ? (
              <>
                <p className="dash-big-number">
                  {formatMoney(period.current.revenue)}
                </p>
                <p className="text-sm">
                  <ChangeVsPrevious
                    current={period.current.revenue}
                    previous={period.previous.revenue}
                    days={days}
                    format={formatMoney}
                  />
                </p>
              </>
            ) : (
              <Skeleton className="mt-3 h-12 w-64" />
            )}
          </div>

          {/* The legend: which line is which. */}
          <div className="text-xs sm:text-right">
            <p>Running total of revenue</p>
            <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 sm:justify-end">
              <li className="flex items-center gap-1.5">
                <span className="dash-key" aria-hidden="true" />
                Last {days} days
              </li>
              <li className="flex items-center gap-1.5">
                <span className="dash-key dash-key-previous" aria-hidden="true" />
                Previous {days} days
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-5 h-64">
          {period ? (
            <Suspense fallback={loading}>
              <RunningTotalChart
                current={period.daily.days}
                previous={period.previousDaily.days}
              />
            </Suspense>
          ) : (
            loading
          )}
        </div>
      </div>

      <dl className="dash-strip mt-4 grid border-t border-[var(--line)] sm:grid-cols-3">
        <Stat
          label="Successful payments"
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
        <Stat
          label="Average payment"
          value={
            period ? formatMoney(period.current.averagePayment) : undefined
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
        <Stat
          label="Active links"
          value={activeLinks === undefined ? undefined : String(activeLinks)}
          footer={
            totalLinks !== undefined && `of ${totalLinks} payment links`
          }
        />
      </dl>
    </section>
  );
}

interface StatProps {
  label: string;
  // Undefined while loading.
  value: string | undefined;
  footer: ReactNode;
}

// One of the three numbers in the strip under the chart.
function Stat({ label, value, footer }: StatProps) {
  return (
    <div className="px-5 py-4 sm:px-7">
      <dt className="text-sm">{label}</dt>
      <dd className="dash-stat-value my-1">
        {value ?? <Skeleton className="h-7 w-24" />}
      </dd>
      <dd className="text-xs">{footer}</dd>
    </div>
  );
}
