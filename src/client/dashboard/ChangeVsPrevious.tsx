import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { percentChange } from "./format.ts";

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
