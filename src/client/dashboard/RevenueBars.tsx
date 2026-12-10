import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from "recharts";
import type { DailyRevenue } from "../../shared/types.ts";
import {
  formatCompactMoney,
  formatDay,
  formatMoney,
  pluralize,
} from "./format.ts";

// The bars of the "Revenue per day" card. This is the only file that uses
// recharts, a large library, and RevenueChart loads it with React.lazy, so
// the landing page doesn't download it.

// One colour for one series: the brand teal (--brand-teal in index.css).
// Chart colours are plain values because recharts writes them into SVG.
const BAR_COLOR = "#0e9a9a";
const GRID_COLOR = "#eef1f5";
const AXIS_TEXT_COLOR = "#5b6475";

type Day = DailyRevenue["days"][number];

// Round steps for the revenue axis (NZ$0, NZ$100, NZ$200...). Left alone,
// recharts picks steps like NZ$85 that are hard to read. Steps are 1, 2, 2.5
// or 5 times a power of ten, and there are about four of them.
function yAxisTicks(days: Day[]): number[] {
  // At least NZ$100 tall, so a period without sales still has a scale.
  const max = Math.max(10_000, ...days.map((day) => day.revenue));
  const roughStep = max / 4;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const step =
    [1, 2, 2.5, 5, 10]
      .map((factor) => factor * magnitude)
      .find((candidate) => candidate >= roughStep) ?? roughStep;
  const top = Math.ceil(max / step) * step;

  return Array.from({ length: top / step + 1 }, (_, index) => index * step);
}

// Revenue per day as columns. Columns suit daily totals: a day without
// sales is simply an empty slot, where a line would dip and climb.
export default function RevenueBars({ days }: { days: Day[] }) {
  const ticks = yAxisTicks(days);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={days} margin={{ top: 8, right: 4, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} stroke={GRID_COLOR} />
        <XAxis
          dataKey="date"
          tickFormatter={(date: string) => formatDay(date)}
          tickLine={false}
          axisLine={false}
          minTickGap={28}
          tick={{ fill: AXIS_TEXT_COLOR, fontSize: 12 }}
        />
        <YAxis
          tickFormatter={(cents: number) => formatCompactMoney(cents)}
          tickLine={false}
          axisLine={false}
          width={64}
          ticks={ticks}
          domain={[0, ticks[ticks.length - 1]]}
          tick={{ fill: AXIS_TEXT_COLOR, fontSize: 12 }}
        />
        <Tooltip
          cursor={{ fill: "rgb(14 154 154 / 0.08)" }}
          content={ChartTooltip}
        />
        <Bar
          dataKey="revenue"
          name="Revenue"
          fill={BAR_COLOR}
          radius={[4, 4, 0, 0]}
          maxBarSize={32}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

// What shows when you hover a day: the date, its revenue and how many
// payments made it up.
function ChartTooltip({ active, payload }: TooltipContentProps) {
  const day = payload?.[0]?.payload as Day | undefined;

  if (!active || !day) {
    return null;
  }

  return (
    <div className="dash-tooltip">
      <p className="font-medium text-[var(--ink)]">{formatDay(day.date, true)}</p>
      <p>
        {formatMoney(day.revenue)} · {pluralize(day.payments, "payment")}
      </p>
    </div>
  );
}
