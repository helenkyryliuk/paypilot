import {
  Ban,
  CircleCheck,
  CircleX,
  Clock,
  LoaderCircle,
  type LucideIcon,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { PaymentStatus, PaymentsList } from "../../shared/types.ts";
import { formatDateTime, formatMoney } from "./format.ts";

interface RecentPaymentsProps {
  // Null while loading.
  recentPayments: PaymentsList | null;
}

// The latest payments of every status, newest first.
export function RecentPayments({ recentPayments }: RecentPaymentsProps) {
  return (
    <section className="dash-card p-5">
      <h2 className="dash-card-title">Recent payments</h2>
      <p className="text-sm">The latest payments of every status, newest first</p>

      {recentPayments === null ? (
        <div className="mt-5 flex flex-col gap-2">
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="h-10 w-full" />
          ))}
        </div>
      ) : recentPayments.payments.length === 0 ? (
        <p className="mt-6 text-sm">
          No payments yet. They show up here as soon as a buyer pays.
        </p>
      ) : (
        <Table className="mt-3">
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead className="hidden sm:table-cell">Status</TableHead>
              <TableHead className="text-right">Amount</TableHead>
              <TableHead className="hidden text-right sm:table-cell">
                Date
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recentPayments.payments.map((payment) => (
              <TableRow key={payment.id}>
                <TableCell>
                  <div className="font-medium text-[var(--ink)]">
                    {payment.productName}
                  </div>
                  <div className="text-xs">/pay/{payment.link}</div>
                  {/* On phones the Status and Date columns are hidden and
                      shown here instead, so the table doesn't scroll sideways. */}
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs sm:hidden">
                    <StatusBadge status={payment.status} />
                    {formatDateTime(payment.createdAt)}
                  </div>
                </TableCell>
                <TableCell className="hidden sm:table-cell">
                  <StatusBadge status={payment.status} />
                </TableCell>
                <TableCell className="text-right font-medium tabular-nums text-[var(--ink)]">
                  {formatMoney(payment.amount)}
                </TableCell>
                <TableCell className="hidden text-right sm:table-cell">
                  {formatDateTime(payment.createdAt)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </section>
  );
}

const STATUSES: Record<
  PaymentStatus,
  { label: string; icon: LucideIcon; className: string }
> = {
  SUCCEEDED: {
    label: "Succeeded",
    icon: CircleCheck,
    className: "dash-status-succeeded",
  },
  FAILED: { label: "Failed", icon: CircleX, className: "dash-status-failed" },
  PENDING: { label: "Pending", icon: Clock, className: "dash-status-pending" },
  PROCESSING: {
    label: "Processing",
    icon: LoaderCircle,
    className: "dash-status-processing",
  },
  CANCELED: { label: "Canceled", icon: Ban, className: "dash-status-canceled" },
};

// A coloured pill with an icon and a word, so the status never relies on
// colour alone.
function StatusBadge({ status }: { status: PaymentStatus }) {
  const { label, icon: Icon, className } = STATUSES[status];

  return (
    <span className={`dash-status ${className}`}>
      <Icon className="size-3.5" aria-hidden="true" />
      {label}
    </span>
  );
}
