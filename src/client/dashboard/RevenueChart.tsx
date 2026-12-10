import { lazy, Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import type { DailyRevenue } from "../../shared/types.ts";
import { formatMoney } from "./format.ts";

// The bars come in a separate file that's downloaded only when this card
// first shows (see RevenueBars.tsx for why).
const RevenueBars = lazy(() => import("./RevenueBars.tsx"));

interface RevenueChartProps {
  // Null while loading.
  daily: DailyRevenue | null;
  days: number;
}

// The "Revenue per day" card: a title, the period's total and the bars.
export function RevenueChart({ daily, days }: RevenueChartProps) {
  const total = daily?.days.reduce((sum, day) => sum + day.revenue, 0) ?? 0;
  const loading = <Skeleton className="size-full" />;

  return (
    <section className="dash-card flex flex-col p-5 lg:col-span-2">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="dash-card-title">Revenue per day</h2>
          <p className="text-sm">Successful payments, last {days} days</p>
        </div>
        {daily && (
          <p className="text-sm">
            Total{" "}
            <span className="font-semibold text-[var(--ink)]">
              {formatMoney(total)}
            </span>
          </p>
        )}
      </div>

      {/* Grows to the height of the card beside it on wide screens. */}
      <div className="mt-4 min-h-64 flex-1">
        {daily ? (
          <Suspense fallback={loading}>
            <RevenueBars days={daily.days} />
          </Suspense>
        ) : (
          loading
        )}
      </div>
    </section>
  );
}
