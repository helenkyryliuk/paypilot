import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { RevenueByLink } from "../../shared/types.ts";
import { formatWholeMoney } from "./format.ts";

const LINKS_SHOWN = 5;

interface TopLinksProps {
  // Null while loading.
  byLink: RevenueByLink | null;
  days: number;
}

// The best-selling links of the period, ranked, with a bar each. The bars
// are plain HTML: each one's width is its revenue compared with the top
// link's.
export function TopLinks({ byLink, days }: TopLinksProps) {
  const links = byLink?.links.slice(0, LINKS_SHOWN) ?? [];
  const topRevenue = links[0]?.revenue ?? 0;

  return (
    <section className="dash-card flex flex-col p-5 sm:p-6 xl:col-span-2">
      <h2 className="dash-card-title">Top products</h2>
      <p className="text-sm">By revenue, last {days} days</p>

      {byLink === null ? (
        <div className="mt-5 flex flex-col gap-5">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-9 w-full" />
          ))}
        </div>
      ) : links.length === 0 ? (
        <p className="mt-6 text-sm">No sales in this period yet.</p>
      ) : (
        <ol className="mt-5 flex flex-col gap-4">
          {links.map((link, index) => (
            <li key={link.link} className="flex items-center gap-3">
              {/* The list is already numbered for screen readers (an <ol>),
                  so the visible number is hidden from them. */}
              <span className="dash-rank" aria-hidden="true">
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="truncate text-[var(--ink)]">
                    {link.productName}
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums text-[var(--ink)]">
                    {formatWholeMoney(link.revenue)}
                  </span>
                </div>
                <div className="dash-bar-track mt-1.5">
                  <div
                    className="dash-bar-fill"
                    style={{ width: `${(link.revenue / topRevenue) * 100}%` }}
                  />
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}

      <Link
        to="/payment-links"
        className="mt-auto inline-flex items-center gap-1 pt-5 text-sm font-medium text-[var(--ink)] hover:underline"
      >
        See all products
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </section>
  );
}
