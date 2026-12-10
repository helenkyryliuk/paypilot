import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceDot,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from "recharts";
import type { DailyRevenue } from "../../shared/types.ts";
import { formatCompactMoney, formatDay, formatMoney } from "./format.ts";

// The chart in the Revenue card. This is the only file that uses recharts,
// a large library, and RevenueOverview loads it with React.lazy, so the
// landing page doesn't download it.

// Chart colours are plain values because recharts writes them into SVG.
const CURRENT_COLOR = "#0e9a9a"; // --brand-teal in index.css
const PREVIOUS_COLOR = "#9aa3b2";
const GRID_COLOR = "#eef1f5";
const AXIS_TEXT_COLOR = "#5b6475";
// The soft teal fade under the line. There's only one chart on the page,
// so a fixed id is enough.
const FILL_ID = "running-total-fill";

type Day = DailyRevenue["days"][number];

// One point per day of the chosen period: how much had been earned by that
// day, in this period and in the period before (by the same day number).
interface Point {
  date: string;
  dayNumber: number;
  current: number;
  previous: number;
}

// [500, 0, 300] becomes [500, 500, 800].
function runningTotals(days: Day[]): number[] {
  const totals: number[] = [];
  let total = 0;

  for (const day of days) {
    total += day.revenue;
    totals.push(total);
  }

  return totals;
}

// Round steps for the money axis (NZ$0, NZ$1K, NZ$2K...). Left alone,
// recharts picks steps like NZ$850 that are hard to read. Steps are 1, 2,
// 2.5 or 5 times a power of ten, and there are about four of them.
function yAxisTicks(highest: number): number[] {
  // At least NZ$100 tall, so a period without sales still has a scale.
  const max = Math.max(10_000, highest);
  const roughStep = max / 4;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const step =
    [1, 2, 2.5, 5, 10]
      .map((factor) => factor * magnitude)
      .find((candidate) => candidate >= roughStep) ?? roughStep;
  const top = Math.ceil(max / step) * step;

  return Array.from({ length: top / step + 1 }, (_, index) => index * step);
}

// The dates to label under the chart: every day for a week, weekly for a
// month and fortnightly for longer. The first and last days are skipped,
// because their labels would be cut off at the chart's edges.
function xAxisTicks(points: Point[]): string[] {
  const step = points.length <= 7 ? 1 : points.length <= 31 ? 7 : 14;
  const offset = Math.floor(step / 2);

  return points
    .filter(
      (_, index) =>
        index > 0 && index < points.length - 1 && index % step === offset,
    )
    .map((point) => point.date);
}

interface RunningTotalChartProps {
  current: Day[];
  previous: Day[];
}

// Revenue as a running total: a teal line for this period and a dashed grey
// line for the period before, so you can see at a glance whether you're
// ahead. Both periods have the same number of days.
export default function RunningTotalChart({
  current,
  previous,
}: RunningTotalChartProps) {
  const currentTotals = runningTotals(current);
  const previousTotals = runningTotals(previous);
  const points: Point[] = current.map((day, index) => ({
    date: day.date,
    dayNumber: index + 1,
    current: currentTotals[index],
    previous: previousTotals[index] ?? 0,
  }));
  const last = points.at(-1);
  const ticks = yAxisTicks(Math.max(last?.current ?? 0, last?.previous ?? 0));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={points} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id={FILL_ID} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={CURRENT_COLOR} stopOpacity={0.22} />
            <stop offset="1" stopColor={CURRENT_COLOR} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke={GRID_COLOR} />
        <XAxis
          dataKey="date"
          ticks={xAxisTicks(points)}
          interval={0}
          tickFormatter={(date: string) => formatDay(date)}
          tickLine={false}
          axisLine={false}
          tick={{ fill: AXIS_TEXT_COLOR, fontSize: 12 }}
        />
        <YAxis
          orientation="right"
          ticks={ticks}
          domain={[0, ticks[ticks.length - 1]]}
          tickFormatter={(cents: number) => formatCompactMoney(cents)}
          tickLine={false}
          axisLine={false}
          width={56}
          tick={{ fill: AXIS_TEXT_COLOR, fontSize: 12 }}
        />
        <Tooltip
          cursor={{ stroke: CURRENT_COLOR, strokeOpacity: 0.35 }}
          content={(props) => (
            <RunningTotalTooltip {...props} dayCount={points.length} />
          )}
        />
        <Area
          dataKey="previous"
          name="Previous period"
          type="linear"
          stroke={PREVIOUS_COLOR}
          strokeWidth={2}
          strokeDasharray="5 5"
          fill="none"
          dot={false}
          activeDot={false}
        />
        <Area
          dataKey="current"
          name="This period"
          type="linear"
          stroke={CURRENT_COLOR}
          strokeWidth={2.5}
          fill={`url(#${FILL_ID})`}
          dot={false}
          activeDot={{
            r: 4.5,
            fill: CURRENT_COLOR,
            stroke: "#fff",
            strokeWidth: 2,
          }}
        />
        {/* A dot where the line ends: today's total. */}
        {last && (
          <ReferenceDot
            x={last.date}
            y={last.current}
            r={4.5}
            fill={CURRENT_COLOR}
            stroke="#fff"
            strokeWidth={2}
          />
        )}
      </AreaChart>
    </ResponsiveContainer>
  );
}

// What shows when you hover a day:
//   Wed, 25 Nov · day 15 of 30
//   Last 30 days: NZ$1,008.00 so far
//   Previous 30 days: NZ$707.00 by day 15
function RunningTotalTooltip({
  active,
  payload,
  dayCount,
}: TooltipContentProps & { dayCount: number }) {
  const point = payload?.[0]?.payload as Point | undefined;

  if (!active || !point) {
    return null;
  }

  return (
    <div className="dash-tooltip">
      <p className="font-medium text-[var(--ink)]">
        {formatDay(point.date, true)}{" "}
        <span className="font-normal text-[var(--ink-muted)]">
          · day {point.dayNumber} of {dayCount}
        </span>
      </p>
      <p className="mt-1.5 flex items-center gap-2">
        <span className="dash-key" aria-hidden="true" />
        <span>
          Last {dayCount} days:{" "}
          <span className="font-semibold text-[var(--ink)]">
            {formatMoney(point.current)}
          </span>{" "}
          so far
        </span>
      </p>
      <p className="mt-1 flex items-center gap-2">
        <span className="dash-key dash-key-previous" aria-hidden="true" />
        <span>
          Previous {dayCount} days:{" "}
          <span className="font-semibold text-[var(--ink)]">
            {formatMoney(point.previous)}
          </span>{" "}
          by day {point.dayNumber}
        </span>
      </p>
    </div>
  );
}
