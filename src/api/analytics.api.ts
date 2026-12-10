import api from "./axiosInstance";
import type {
  DailyRevenue,
  PaymentsList,
  RevenueByLink,
  RevenueSummary,
} from "../shared/types.ts";

// Whole days in New Zealand time, both included: { from: "2026-11-01",
// to: "2026-11-30" }.
export interface DateRange {
  from: string;
  to: string;
}

export async function getRevenueSummary(
  range: DateRange,
): Promise<RevenueSummary> {
  const response = await api.get<RevenueSummary>("/analytics/revenue", {
    params: range,
  });

  return response.data;
}

export async function getDailyRevenue(range: DateRange): Promise<DailyRevenue> {
  const response = await api.get<DailyRevenue>("/analytics/revenue/daily", {
    params: range,
  });

  return response.data;
}

export async function getRevenueByLink(
  range: DateRange,
): Promise<RevenueByLink> {
  const response = await api.get<RevenueByLink>(
    "/analytics/revenue/by-link",
    { params: range },
  );

  return response.data;
}

// The newest payments of every status (succeeded, failed, pending...).
export async function getRecentPayments(limit: number): Promise<PaymentsList> {
  const response = await api.get<PaymentsList>("/analytics/payments", {
    params: { status: "all", limit },
  });

  return response.data;
}
