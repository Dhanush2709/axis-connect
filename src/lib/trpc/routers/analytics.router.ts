import crypto from "node:crypto";

import { z } from "zod";
import { getISOWeek } from "date-fns";

import { redis } from "@lib/cache/client";
import { cacheKeys } from "@lib/cache/keys";
import { TTL_ANALYTICS } from "@lib/cache/ttl";

import { adminProcedure } from "../middleware";
import { createTRPCRouter } from "../server";

const DateRangeInput = z.object({ from: z.date(), to: z.date() });

function hashRange(range: z.infer<typeof DateRangeInput>) {
  return crypto.createHash("sha256").update(`${range.from.toISOString()}|${range.to.toISOString()}`).digest("hex").slice(0, 16);
}

async function withCache<T>(key: string, ttlSeconds: number, fn: () => Promise<T>) {
  if (redis) {
    const cached = await redis.get<T>(key);
    if (cached) return cached;
  }
  const value = await fn();
  if (redis) await redis.set(key, value, { ex: ttlSeconds });
  return value;
}

export const analyticsRouter = createTRPCRouter({
  getRevenueChart: adminProcedure.input(DateRangeInput).query(async ({ ctx, input }) => {
    const key = cacheKeys.analytics("getRevenueChart", hashRange(input));
    return withCache(key, TTL_ANALYTICS, async () => {
      const rows = await ctx.db.$queryRaw<Array<{ month: Date; jobValue: number; platformFee: number }>>`
        SELECT date_trunc('month', "createdAt") AS month,
               COALESCE(SUM("jobValue"), 0)::int AS "jobValue",
               COALESCE(SUM("feeAmount"), 0)::int AS "platformFee"
        FROM "PlatformTransaction"
        WHERE "createdAt" >= ${input.from} AND "createdAt" <= ${input.to}
        GROUP BY 1
        ORDER BY 1 ASC
      `;
      return rows.map((r) => ({
        month: new Intl.DateTimeFormat("en-IN", { month: "short", year: "2-digit" }).format(new Date(r.month)),
        jobValue: Number(r.jobValue),
        platformFee: Number(r.platformFee),
      }));
    });
  }),

  getJobVolumeChart: adminProcedure.input(DateRangeInput).query(async ({ ctx, input }) => {
    const key = cacheKeys.analytics("getJobVolumeChart", hashRange(input));
    return withCache(key, TTL_ANALYTICS, async () => {
      const rows = await ctx.db.$queryRaw<Array<{ month: Date; status: string; count: number }>>`
        SELECT date_trunc('month', "createdAt") AS month, "status", COUNT(*)::int AS count
        FROM "Job"
        WHERE "createdAt" >= ${input.from} AND "createdAt" <= ${input.to}
        GROUP BY 1, 2
        ORDER BY 1 ASC
      `;

      const keyOf = (d: Date) => d.toISOString().slice(0, 7);
      const buckets = new Map<string, { month: string; confirmed: number; inProgress: number; delivered: number; cancelled: number }>();

      for (const row of rows) {
        const k = keyOf(new Date(row.month));
        if (!buckets.has(k)) {
          buckets.set(k, {
            month: new Intl.DateTimeFormat("en-IN", { month: "short", year: "2-digit" }).format(new Date(row.month)),
            confirmed: 0,
            inProgress: 0,
            delivered: 0,
            cancelled: 0,
          });
        }
        const b = buckets.get(k)!;
        if (row.status === "CONFIRMED") b.confirmed += Number(row.count);
        if (row.status === "IN_PROGRESS" || row.status === "DISPATCHED") b.inProgress += Number(row.count);
        if (row.status === "DELIVERED") b.delivered += Number(row.count);
        if (row.status === "CANCELLED") b.cancelled += Number(row.count);
      }

      return Array.from(buckets.values());
    });
  }),

  getServiceDistribution: adminProcedure.query(async ({ ctx }) => {
    const key = cacheKeys.analytics("getServiceDistribution", "all");
    return withCache(key, TTL_ANALYTICS, async () => {
      const grouped = await ctx.db.job.groupBy({
        by: ["serviceType"],
        where: { status: { not: "CANCELLED" } },
        _count: { _all: true },
      });
      const total = grouped.reduce((sum, g) => sum + g._count._all, 0);
      return grouped
        .map((g) => ({
          serviceType: g.serviceType,
          count: g._count._all,
          percentage: total ? (g._count._all / total) * 100 : 0,
        }))
        .sort((a, b) => b.count - a.count);
    });
  }),

  getTopVendors: adminProcedure.query(async ({ ctx }) => {
    const key = cacheKeys.analytics("getTopVendors", "all");
    return withCache(key, TTL_ANALYTICS, async () => {
      const rows = await ctx.db.$queryRaw<
        Array<{ vendorId: string; completedJobs: number; totalRevenue: number; businessName: string; avgRating: number }>
      >`
        SELECT vp."userId" as "vendorId",
               vp."businessName" as "businessName",
               vp."avgRating" as "avgRating",
               COUNT(j.*)::int as "completedJobs",
               COALESCE(SUM(pt."jobValue"),0)::int as "totalRevenue"
        FROM "VendorProfile" vp
        JOIN "PlatformTransaction" pt ON pt."vendorId" = vp."userId"
        JOIN "Job" j ON j."id" = pt."jobId" AND j."status" = 'DELIVERED'
        GROUP BY vp."userId", vp."businessName", vp."avgRating"
        ORDER BY "totalRevenue" DESC
        LIMIT 10
      `;
      return rows.map((r) => ({
        businessName: r.businessName,
        completedJobs: Number(r.completedJobs),
        avgRating: Number(r.avgRating),
        totalRevenue: Number(r.totalRevenue),
      }));
    });
  }),

  getCustomerGrowth: adminProcedure.input(DateRangeInput).query(async ({ ctx, input }) => {
    const key = cacheKeys.analytics("getCustomerGrowth", hashRange(input));
    return withCache(key, TTL_ANALYTICS, async () => {
      const rows = await ctx.db.$queryRaw<Array<{ month: Date; newCustomers: number }>>`
        SELECT date_trunc('month', "createdAt") AS month, COUNT(*)::int AS "newCustomers"
        FROM "User"
        WHERE "role" = 'customer'
          AND "createdAt" >= ${input.from} AND "createdAt" <= ${input.to}
        GROUP BY 1
        ORDER BY 1 ASC
      `;
      let cumulative = 0;
      return rows.map((r) => {
        cumulative += Number(r.newCustomers);
        return {
          month: new Intl.DateTimeFormat("en-IN", { month: "short", year: "2-digit" }).format(new Date(r.month)),
          newCustomers: Number(r.newCustomers),
          cumulative,
        };
      });
    });
  }),

  getVendorResponseTime: adminProcedure.input(DateRangeInput).query(async ({ ctx, input }) => {
    const key = cacheKeys.analytics("getVendorResponseTime", hashRange(input));
    return withCache(key, TTL_ANALYTICS, async () => {
      const rows = await ctx.db.$queryRaw<Array<{ week: Date; avgHours: number }>>`
        WITH first_quotes AS (
          SELECT q."jobId", MIN(q."createdAt") as first_quote_at
          FROM "Quote" q
          GROUP BY q."jobId"
        )
        SELECT date_trunc('week', j."createdAt") as week,
               AVG(EXTRACT(EPOCH FROM (fq.first_quote_at - j."createdAt")) / 3600.0) as "avgHours"
        FROM "Job" j
        JOIN first_quotes fq ON fq."jobId" = j."id"
        WHERE j."createdAt" >= ${input.from} AND j."createdAt" <= ${input.to}
        GROUP BY 1
        ORDER BY 1 ASC
      `;
      return rows.map((r) => ({
        week: `W${getISOWeek(new Date(r.week))}`,
        avgHours: Math.round(Number(r.avgHours) * 10) / 10,
        target: 24,
      }));
    });
  }),

  getDashboardSummary: adminProcedure.query(async ({ ctx }) => {
    const key = cacheKeys.analytics("getDashboardSummary", "all");
    return withCache(key, 300, async () => {
      const [revenueAgg, jobsThisMonth, vendorsActive, repeatCustomer] = await Promise.all([
        ctx.db.platformTransaction.aggregate({ _sum: { jobValue: true, feeAmount: true }, _avg: { jobValue: true } }),
        ctx.db.job.count({
          where: {
            createdAt: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) },
          },
        }),
        ctx.db.vendorProfile.count({ where: { user: { isActive: true }, isVerified: true } }),
        ctx.db.job.groupBy({ by: ["customerId"], _count: { _all: true } }),
      ]);

      const totalRevenue = Number(revenueAgg._sum.jobValue ?? 0);
      const platformFee = Number(revenueAgg._sum.feeAmount ?? 0);
      const avgJobValue = Number(revenueAgg._avg.jobValue ?? 0);
      const vendorUtilization = vendorsActive ? Math.min(100, (jobsThisMonth / vendorsActive) * 100) : 0;
      const repeatCustomers = repeatCustomer.filter((c) => c._count._all > 1).length;
      const repeatCustomerRate = repeatCustomer.length ? (repeatCustomers / repeatCustomer.length) * 100 : 0;

      return {
        totalRevenue,
        platformFee,
        jobsThisMonth,
        avgJobValue,
        vendorUtilization,
        repeatCustomerRate,
      };
    });
  }),
});