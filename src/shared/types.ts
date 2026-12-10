export type PublicPaymentLink = {
  id: string;
  slug: string;
  productName: string;
  description?: string;
  amount: number;
  currency: "nzd";
  productType: "digital_download" | "service";
  sellerName: string;
  supportEmail?: string;
  productUrl?: string;
};

export type PaymentPageData = {
  paymentLink: PublicPaymentLink;
  clientSecret: string;
};

export type PaymentLinkParams = {
  slug: string;
};
export type CreatePaymentIntentResponse = {
  clientSecret: string;
};

export type PaymentStatus =
  | "PENDING"
  | "PROCESSING"
  | "SUCCEEDED"
  | "FAILED"
  | "CANCELED";

export type PaymentConfirmation = {
  status: PaymentStatus;
  productName: string;
  amount: number;
  currency: string;
  paymentIntentId: string;
  customerEmail: string | null;
  paidAt: string;
  downloadUrl: string | null;
  supportEmail: string;
};

export interface PaymentLink {
  id: string;
  productName: string;
  description: string | null;
  amount: number;
  currency: string;
  slug: string;
  downloadUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  totalPayments?: number;
  revenue?: number;
}

export interface RevenueSummary {
  filters: {
    from: string | null;
    to: string | null;
    timeZone: string;
    link: string | null;
  };
  currency: string;
  revenue: number;
  payments: number;
  averagePayment: number;
}

// GET /api/analytics/revenue/daily: one entry per day, days without
// payments included, for the revenue chart.
export interface DailyRevenue {
  filters: {
    from: string;
    to: string;
    timeZone: string;
    link: string | null;
  };
  currency: string;
  days: {
    date: string;
    revenue: number;
    payments: number;
  }[];
}

// GET /api/analytics/revenue/by-link: highest revenue first.
export interface RevenueByLink {
  filters: {
    from: string | null;
    to: string | null;
    timeZone: string;
  };
  currency: string;
  links: {
    productName: string;
    link: string;
    revenue: number;
    payments: number;
  }[];
}

// One payment from GET /api/analytics/payments. No buyer details.
export interface AnalyticsPayment {
  id: string;
  productName: string;
  link: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  // New Zealand time with its offset, such as "2026-12-01T09:00:00+13:00".
  createdAt: string;
}

export interface PaymentsList {
  filters: {
    from: string | null;
    to: string | null;
    timeZone: string;
    link: string | null;
    status: PaymentStatus | "ALL";
    limit: number;
  };
  // Every matching payment, even past the limit.
  total: number;
  payments: AnalyticsPayment[];
}
