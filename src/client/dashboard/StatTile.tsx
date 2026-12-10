import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { percentChange } from "./format.ts";

interface StatTileProps {
  label: string;
  icon: LucideIcon;
  // Undefined while loading.
  value: string | undefined;
  footer: ReactNode;
}

// One headline number, such as revenue, with a line of context under it.
// The tile's three parts (label, number, footer) sit on rows it shares with
// the other tiles beside it (a CSS subgrid), so the numbers line up even
// when one label or footer wraps onto two lines. The grid around the tiles
// is in DashboardPage.
export function StatTile({ label, icon: Icon, value, footer }: StatTileProps) {
  return (
    <div className="dash-card @container row-span-3 grid grid-rows-subgrid gap-3 p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium">{label}</p>
        <span className="lp-icon-tile size-8! shrink-0" aria-hidden="true">
          <Icon className="size-4" />
        </span>
      </div>
      {value === undefined ? (
        <Skeleton className="h-8 w-32" />
      ) : (
        <p className="dash-stat-value self-end">{value}</p>
      )}
      <p className="text-xs">{footer}</p>
    </div>
  );
}

// Above this, a percentage stops meaning much: one small sale in the
// previous period turns any total into a jump of thousands of percent.
const MAX_SHOWN_PERCENT = 999;

interface ChangeVsPreviousProps {
  current: number;
  previous: number;
  days: number;
  // How to show the previous value when the change is too big for a
  // percentage, for example as money.
  format?: (value: number) => string;
}

// "↗ 12% vs previous 30 days", green when up and red when down. The arrow
// and the word "Up" or "Down" (hidden when a percentage shows) mean colour
// isn't the only signal.
export function ChangeVsPrevious({
  current,
  previous,
  days,
  format = String,
}: ChangeVsPreviousProps) {
  const change = percentChange(current, previous);

  if (change === null) {
    return <span>No sales in the previous {days} days</span>;
  }

  const rounded = Math.round(change);

  if (rounded === 0) {
    return <span>Same as the previous {days} days</span>;
  }

  const isUp = rounded > 0;
  const Arrow = isUp ? ArrowUpRight : ArrowDownRight;
  const direction = isUp ? "Up" : "Down";
  const isTooBig = Math.abs(rounded) > MAX_SHOWN_PERCENT;

  return (
    <>
      <span
        className={`font-semibold whitespace-nowrap ${
          isUp ? "dash-change-up" : "dash-change-down"
        }`}
      >
        <Arrow
          className="mr-0.5 inline size-3.5 align-[-0.2em]"
          aria-hidden="true"
        />
        {isTooBig ? (
          `${direction} from`
        ) : (
          <>
            <span className="sr-only">{direction}</span>
            {Math.abs(rounded)}%
          </>
        )}
      </span>{" "}
      {isTooBig
        ? `${format(previous)} in the previous ${days} days`
        : `vs previous ${days} days`}
    </>
  );
}
