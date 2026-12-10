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

// The latest payments of every status, newest first: the product with the
// date under it, a status pill and the amount.
export function RecentPayments({ recentPayments }: RecentPaymentsProps) {
  return (
    <section className="dash-card p-5 sm:p-6 xl:col-span-3">
      <h2 className="dash-card-title">Recent payments</h2>
      <p className="text-sm">Every status, newest first</p>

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
              <TableHead className="hidden w-40 sm:table-cell">Status</TableHead>
              <TableHead className="w-28 text-right">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recentPayments.payments.map((payment) => (
              <TableRow key={payment.id}>
                <TableCell className="py-3">
                  <div className="font-medium text-[var(--ink)]">
                    {payment.productName}
                  </div>
                  <div className="text-xs">
                    {formatDateTime(payment.createdAt)}
                  </div>
                  {/* On phones the Status column is hidden and the pill
                      shows here instead, so the table fits the screen. */}
                  <div className="mt-1.5 sm:hidden">
                    <StatusBadge status={payment.status} />
                  </div>
                </TableCell>
                <TableCell className="hidden sm:table-cell">
                  <StatusBadge status={payment.status} />
                </TableCell>
                <TableCell className="text-right font-semibold tabular-nums text-[var(--ink)]">
                  {formatMoney(payment.amount)}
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
