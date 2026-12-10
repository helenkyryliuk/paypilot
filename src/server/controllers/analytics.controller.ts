// Read-only endpoints for questions about payments over time. The MCP tools
// (src/mcp/) and the dashboard use them.
//
// Choices that apply to every endpoint here:
// - Dates are whole days in New Zealand time, written "2026-11-01". The
//   database stores UTC, where a payment at 9am on 1 December in NZ is still
//   30 November, so the days are converted here.
// - Every response repeats the filters it used, so the caller (often an AI)
//   can see exactly what the numbers cover.
// - No buyer names or emails: the API has no login yet, so anything these
//   endpoints return is public.
// - Amounts are in cents, like the rest of the API.
import type { Request, Response } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { reportError } from "../lib/errorReporting.js";
import { PaymentStatus } from "../../generated/prisma/enums.js";
import type { Prisma } from "../../generated/prisma/client.js";

// All sellers are in New Zealand for now. Once sellers can choose their own
// time zone, it comes from their settings instead.
const TIME_ZONE = "Pacific/Auckland";

// ---- Query string checks ----

// A real calendar day such as "2026-11-01" (so "2026-02-30" is rejected).
const day = z.iso.date({ error: "must be a date like 2026-11-01" });

const periodFilters = {
  from: day.optional(),
  to: day.optional(),
  // A payment link's slug, as in its public URL /pay/<slug>.
  link: z.string().trim().min(1, "must not be empty").optional(),
};

// "2026-11-01" <= "2026-11-30" compares correctly as plain text.
function fromIsNotAfterTo(query: { from?: string; to?: string }): boolean {
  return !query.from || !query.to || query.from <= query.to;
}

// strictObject rejects names it doesn't know, such as ?start=2026-11-01.
// Ignoring them would quietly return all-time numbers instead of an error.
const revenueQuery = z
  .strictObject(periodFilters)
  .refine(fromIsNotAfterTo, "from must be on or before to");

// Daily totals need both ends of the range, so the response has a fixed
// number of days. A year is plenty for a chart and keeps the response small.
const MAX_DAYS = 366;

const requiredDay = z.iso.date({
  error: (issue) =>
    issue.input === undefined
      ? "is required (a date like 2026-11-01)"
      : "must be a date like 2026-11-01",
});

const dailyRevenueQuery = z
  .strictObject({
    from: requiredDay,
    to: requiredDay,
    link: periodFilters.link,
  })
  .refine(fromIsNotAfterTo, "from must be on or before to")
  .refine(
    (query) => dayCount(query.from, query.to) <= MAX_DAYS,
    `from and to must be at most ${MAX_DAYS} days apart`,
  );

// Totals per link, so no link filter here.
const revenueByLinkQuery = z
  .strictObject({ from: periodFilters.from, to: periodFilters.to })
  .refine(fromIsNotAfterTo, "from must be on or before to");

const paymentStatusNames = [...Object.values(PaymentStatus), "ALL"].join(", ");

const paymentsQuery = z
  .strictObject({
    ...periodFilters,
    // Only successful payments unless another status is asked for. A
    // PENDING payment is created every time a checkout page opens, so most
    // of them are just visits. ALL returns every status (the dashboard's
    // recent payments list shows them with a badge).
    status: z
      .preprocess(
        (value) => (typeof value === "string" ? value.toUpperCase() : value),
        z.union([z.enum(PaymentStatus), z.literal("ALL")], {
          error: `must be one of ${paymentStatusNames}`,
        }),
      )
      .default("SUCCEEDED"),
    // Caps the list so one call can't flood an AI's context window. `total`
    // in the response still counts every match.
    limit: z.coerce
      .number({ error: "must be a number" })
      .int("must be a whole number")
      .min(1, "must be between 1 and 50")
      .max(50, "must be between 1 and 50")
      .default(10),
  })
  .refine(fromIsNotAfterTo, "from must be on or before to");

// Checks the query string against a schema. If it fails, sends a 400 saying
// what to fix (an AI reads this message too) and returns undefined.
function parseQuery<Schema extends z.ZodType>(
  schema: Schema,
  request: Request,
  response: Response,
): z.output<Schema> | undefined {
  const result = schema.safeParse(request.query);

  if (result.success) {
    return result.data;
  }

  const message = result.error.issues
    .map((issue) =>
      issue.path.length > 0
        ? `${issue.path.join(".")} ${issue.message}`
        : issue.message,
    )
    .join("; ");

  response.status(400).json({ message });
  return undefined;
}

// ---- Dates in New Zealand time ----

// The time zone's distance from UTC at a moment: "+13:00" in NZ summer,
// "+12:00" in winter.
function utcOffset(moment: Date): string {
  const offset = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    timeZoneName: "longOffset",
  })
    .formatToParts(moment)
    .find((part) => part.type === "timeZoneName")?.value; // "GMT+13:00"

  return offset?.replace("GMT", "") || "+00:00";
}

// The moment a day starts in NZ: "2026-12-01" is 2026-11-30T11:00:00Z.
function startOfDay(date: string): Date {
  // The offset depends on the date (daylight saving), so guess with the
  // offset at midnight UTC, then check the offset at the guessed moment. The
  // second step corrects the guess on the days the clocks change.
  const guess = new Date(
    `${date}T00:00:00${utcOffset(new Date(`${date}T00:00:00Z`))}`,
  );

  return new Date(`${date}T00:00:00${utcOffset(guess)}`);
}

// "2026-11-30" becomes "2026-12-01".
function nextDay(date: string): string {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 1);

  return next.toISOString().slice(0, 10);
}

// How many days from `from` to `to`, both included: 1 to 30 November is 30.
function dayCount(from: string, to: string): number {
  const millisecondsPerDay = 24 * 60 * 60 * 1000;

  return (Date.parse(to) - Date.parse(from)) / millisecondsPerDay + 1;
}

// Every day from `from` to `to`, both included.
function daysInRange(from: string, to: string): string[] {
  const days: string[] = [];

  for (let date = from; date <= to; date = nextDay(date)) {
    days.push(date);
  }

  return days;
}

// A moment in NZ time with its offset, such as "2026-12-01T09:00:00+13:00",
// so payment times use the same days as the filters.
function toLocalTime(moment: Date): string {
  // The Swedish ("sv-SE") format happens to be "2026-12-01 09:00:00".
  const local = moment.toLocaleString("sv-SE", { timeZone: TIME_ZONE });

  return `${local.replace(" ", "T")}${utcOffset(moment)}`;
}

// ---- Shared filter ----

// The Prisma `where` for one status (or every status, when left out), the
// date range and (optionally) one link. Returns undefined when no link has
// that slug.
async function paymentFilter(
  query: { from?: string; to?: string; link?: string },
  status?: PaymentStatus,
): Promise<Prisma.PaymentWhereInput | undefined> {
  const where: Prisma.PaymentWhereInput = {
    status,
    createdAt: {
      gte: query.from ? startOfDay(query.from) : undefined,
      // `to` includes its whole day, so stop where the next day starts.
      lt: query.to ? startOfDay(nextDay(query.to)) : undefined,
    },
  };

  if (query.link) {
    const paymentLink = await prisma.paymentLink.findUnique({
      where: { slug: query.link },
      select: { id: true },
    });

    if (!paymentLink) {
      return undefined;
    }

    where.paymentLinkId = paymentLink.id;
  }

  return where;
}

// ---- Endpoints ----

// GET /api/analytics/revenue?from=2026-11-01&to=2026-11-30&link=<slug>
// Revenue from successful payments between two dates. With no dates, it covers all time.
export async function getRevenueSummary(
  request: Request,
  response: Response,
): Promise<void> {
  const query = parseQuery(revenueQuery, request, response);

  if (!query) {
    return;
  }

  try {
    const where = await paymentFilter(query, "SUCCEEDED");

    if (!where) {
      response
        .status(404)
        .json({ message: `No payment link has the slug "${query.link}"` });
      return;
    }

    const result = await prisma.payment.aggregate({
      where: { ...where, currency: "nzd" },
      _sum: { amount: true },
      _count: { _all: true },
    });
    const revenue = result._sum.amount ?? 0;
    const payments = result._count._all;
    response.json({
      filters: {
        from: query.from ?? null,
        to: query.to ?? null,
        timeZone: TIME_ZONE,
        link: query.link ?? null,
      },

      currency: "nzd",
      revenue,
      payments,
      averagePayment: payments > 0 ? Math.round(revenue / payments) : 0,
    });
  } catch (error) {
    await reportError("Get revenue summary error:", error, request);

    response.status(500).json({
      message: "Unable to load the revenue summary",
    });
  }
}

// GET /api/analytics/payments?status=FAILED&from=...&to=...&link=<slug>&limit=10
// Individual payments, newest first.
export async function getPayments(
  request: Request,
  response: Response,
): Promise<void> {
  const query = parseQuery(paymentsQuery, request, response);

  if (!query) {
    return;
  }

  try {
    const where = await paymentFilter(
      query,
      query.status === "ALL" ? undefined : query.status,
    );

    if (!where) {
      response
        .status(404)
        .json({ message: `No payment link has the slug "${query.link}"` });
      return;
    }

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: query.limit,
        // Only these fields, so buyer names and emails never leave the
        // database.
        select: {
          id: true,
          amount: true,
          currency: true,
          status: true,
          createdAt: true,
          paymentLink: { select: { productName: true, slug: true } },
        },
      }),
      prisma.payment.count({ where }),
    ]);

    response.json({
      filters: {
        from: query.from ?? null,
        to: query.to ?? null,
        timeZone: TIME_ZONE,
        link: query.link ?? null,
        status: query.status,
        limit: query.limit,
      },
      // Every payment that matches, even past the limit, so the caller
      // doesn't have to count (and knows when the list is cut short).
      total,
      payments: payments.map((payment) => ({
        id: payment.id,
        productName: payment.paymentLink.productName,
        link: payment.paymentLink.slug,
        amount: payment.amount,
        currency: payment.currency,
        status: payment.status,
        createdAt: toLocalTime(payment.createdAt),
      })),
    });
  } catch (error) {
    await reportError("Get payments error:", error, request);

    response.status(500).json({
      message: "Unable to load payments",
    });
  }
}

// GET /api/analytics/revenue/daily?from=2026-11-01&to=2026-11-30&link=<slug>
// Revenue and successful payments for each day in the range, including days
// with none, so a chart can draw every day.
export async function getDailyRevenue(
  request: Request,
  response: Response,
): Promise<void> {
  const query = parseQuery(dailyRevenueQuery, request, response);

  if (!query) {
    return;
  }

  try {
    const where = await paymentFilter(query, "SUCCEEDED");

    if (!where) {
      response
        .status(404)
        .json({ message: `No payment link has the slug "${query.link}"` });
      return;
    }

    // Loads each payment's amount and time, then adds them up per NZ day
    // here. That's simpler to read than time zone maths in SQL, and quick
    // enough for one seller's payments over at most a year.
    const payments = await prisma.payment.findMany({
      where: { ...where, currency: "nzd" },
      select: { amount: true, createdAt: true },
    });

    // Start every day at zero, so days without payments are still listed.
    const totals = new Map(
      daysInRange(query.from, query.to).map((date) => [
        date,
        { revenue: 0, payments: 0 },
      ]),
    );

    for (const payment of payments) {
      // "2026-12-01T09:00:00+13:00" starts with its NZ date.
      const date = toLocalTime(payment.createdAt).slice(0, 10);
      const total = totals.get(date);

      if (total) {
        total.revenue += payment.amount;
        total.payments += 1;
      }
    }

    response.json({
      filters: {
        from: query.from,
        to: query.to,
        timeZone: TIME_ZONE,
        link: query.link ?? null,
      },
      currency: "nzd",
      days: Array.from(totals, ([date, total]) => ({ date, ...total })),
    });
  } catch (error) {
    await reportError("Get daily revenue error:", error, request);

    response.status(500).json({
      message: "Unable to load the daily revenue",
    });
  }
}

// GET /api/analytics/revenue/by-link?from=2026-11-01&to=2026-11-30
// Revenue and successful payments for each link, highest revenue first.
// Links without a sale in the period are left out.
export async function getRevenueByLink(
  request: Request,
  response: Response,
): Promise<void> {
  const query = parseQuery(revenueByLinkQuery, request, response);

  if (!query) {
    return;
  }

  try {
    // Without a link filter, paymentFilter always returns a filter.
    const where = await paymentFilter(query, "SUCCEEDED");

    // One row per link, added up by the database.
    const totals = await prisma.payment.groupBy({
      by: ["paymentLinkId"],
      where: { ...where, currency: "nzd" },
      _sum: { amount: true },
      _count: { _all: true },
      orderBy: { _sum: { amount: "desc" } },
    });

    const paymentLinks = await prisma.paymentLink.findMany({
      where: { id: { in: totals.map((total) => total.paymentLinkId) } },
      select: { id: true, productName: true, slug: true },
    });
    const paymentLinksById = new Map(
      paymentLinks.map((paymentLink) => [paymentLink.id, paymentLink]),
    );

    response.json({
      filters: {
        from: query.from ?? null,
        to: query.to ?? null,
        timeZone: TIME_ZONE,
      },
      currency: "nzd",
      // A link with payments can't be deleted (the database restricts it),
      // so every row has its link. flatMap skips one just in case.
      links: totals.flatMap((total) => {
        const paymentLink = paymentLinksById.get(total.paymentLinkId);

        return paymentLink
          ? [
              {
                productName: paymentLink.productName,
                link: paymentLink.slug,
                revenue: total._sum.amount ?? 0,
                payments: total._count._all,
              },
            ]
          : [];
      }),
    });
  } catch (error) {
    await reportError("Get revenue by link error:", error, request);

    response.status(500).json({
      message: "Unable to load revenue by link",
    });
  }
}
