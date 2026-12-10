import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { RevenueByLink } from "../../shared/types.ts";
import { formatMoney, pluralize } from "./format.ts";

const LINKS_SHOWN = 5;

interface RevenueByLinkListProps {
  // Null while loading.
  byLink: RevenueByLink | null;
}

// The best-selling links as a ranked list with a bar each. The bars are
// plain HTML: each one's width is its revenue compared with the top link.
export function RevenueByLinkList({ byLink }: RevenueByLinkListProps) {
  const links = byLink?.links.slice(0, LINKS_SHOWN) ?? [];
  const topRevenue = links[0]?.revenue ?? 0;
  const hiddenCount = (byLink?.links.length ?? 0) - links.length;

  return (
    <section className="dash-card flex flex-col p-5">
      <h2 className="dash-card-title">Revenue by link</h2>
      <p className="text-sm">Your top links in this period</p>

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
          {links.map((link) => (
            <li key={link.link}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="truncate font-medium text-[var(--ink)]">
                  {link.productName}
                </span>
                <span className="shrink-0 font-medium tabular-nums text-[var(--ink)]">
                  {formatMoney(link.revenue)}
                </span>
              </div>
              <div className="mt-1.5 flex items-center gap-3">
                <div className="dash-bar-track flex-1">
                  <div
                    className="dash-bar-fill"
                    style={{ width: `${(link.revenue / topRevenue) * 100}%` }}
                  />
                </div>
                <span className="w-20 shrink-0 text-right text-xs">
                  {pluralize(link.payments, "payment")}
                </span>
              </div>
            </li>
          ))}
        </ol>
      )}

      <Link
        to="/payment-links"
        className="mt-auto inline-flex items-center gap-1 pt-5 text-sm font-medium text-[var(--ink)] hover:underline"
      >
        {hiddenCount > 0
          ? `See all links (${hiddenCount} more)`
          : "See all payment links"}
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </section>
  );
}
