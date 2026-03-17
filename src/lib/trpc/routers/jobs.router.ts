import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { redis } from "@lib/cache/client";
import { cacheKeys } from "@lib/cache/keys";
import { TTL_MATCH } from "@lib/cache/ttl";
import { db } from "@lib/db";
import { sendEmail } from "@lib/email/sendEmail";

import { FullJobSchema, JobStatusSchema, ServiceTypeSchema } from "@/features/jobs/schemas/job.schema";
import { matchVendors } from "@/features/jobs/utils/matchingAlgorithm";
import { maskVendorForCustomer } from "@lib/utils/maskData";

import {
  adminEmployeeOrVendorProcedure,
  adminProcedure,
  customerProcedure,
  vendorProcedure,
  rateLimitType,
} from "../middleware";
import { createTRPCRouter } from "../server";

const PaginationSchema = z.object({ page: z.number().int().min(1).default(1), limit: z.number().int().min(1).max(100).default(20) });

const JobListStatusSchema = z.union([JobStatusSchema, z.literal("all")]);

function canTransition(from: z.infer<typeof JobStatusSchema>, to: z.infer<typeof JobStatusSchema>) {
  if (from === to) return true;
  const order: Array<z.infer<typeof JobStatusSchema>> = ["OPEN", "QUOTED", "CONFIRMED", "IN_PROGRESS", "DISPATCHED", "DELIVERED"];
  if (to === "CANCELLED") return from !== "DELIVERED";
  const fromIdx = order.indexOf(from);
  const toIdx = order.indexOf(to);
  return fromIdx !== -1 && toIdx !== -1 && toIdx >= fromIdx;
}

export const jobsRouter = createTRPCRouter({
  estimateMatches: customerProcedure
    .input(z.object({ serviceType: ServiceTypeSchema }))
    .query(async ({ input }) => {
      const count = await db.vendorProfile.count({
        where: { isVerified: true, services: { has: input.serviceType }, user: { isActive: true } },
      });
      return { count };
    }),

  createJob: customerProcedure.use(rateLimitType("jobPost")).input(FullJobSchema).mutation(async ({ ctx, input }) => {
    const job = await db.job.create({
      data: {
        customerId: ctx.session.user.id,
        title: input.title,
        description: input.description,
        serviceType: input.serviceType,
        material: input.material,
        quantity: input.quantity,
        surfaceFinish: input.surfaceFinish,
        specialNotes: input.specialNotes || null,
        specFileUrl: input.specFileUrl || null,
        deadline: new Date(input.deadline),
        urgency: input.urgency,
        budgetType: input.budgetType,
        budgetMin: input.budgetType === "FIXED" ? Math.round(input.budgetMin ?? 0) : null,
        budgetMax: input.budgetType === "FIXED" ? Math.round(input.budgetMax ?? 0) : null,
        deliveryCity: input.deliveryCity,
        deliveryState: input.deliveryState,
        deliveryMode: input.deliveryMode,
        status: "OPEN",
      },
    });

    const vendorProfiles = await db.vendorProfile.findMany({
      where: { isVerified: true, services: { has: input.serviceType }, user: { isActive: true } },
      include: { user: { select: { id: true, email: true, isActive: true } } },
      take: 500,
    });

    const ranked = matchVendors(
      { serviceType: input.serviceType },
      vendorProfiles.map((vp) => ({
        vendorId: vp.userId,
        businessName: vp.businessName,
        city: vp.city,
        services: vp.services,
        avgRating: vp.avgRating,
        responseTimeHours: vp.responseTimeHours,
        totalJobsCompleted: vp.totalJobsCompleted,
        subscriptionTier: vp.subscriptionTier,
        isVerified: vp.isVerified,
        isActive: vp.user.isActive,
      })),
    );

    if (ranked.length) {
      await db.jobVendorMatch.createMany({
        data: ranked.map((v) => ({ jobId: job.id, vendorId: v.vendorId, matchScore: v.matchScore })),
        skipDuplicates: true,
      });

      if (redis) {
        await redis.set(cacheKeys.jobMatches(job.id), ranked.map((v) => ({ vendorId: v.vendorId, matchScore: v.matchScore })), {
          ex: TTL_MATCH,
        });
      }

      await db.notification.createMany({
        data: ranked.map((v) => ({
          userId: v.vendorId,
          type: "job",
          title: "New job match",
          body: `A new job matches your services: ${job.title}`,
        })),
      });

      await Promise.all(
        vendorProfiles
          .filter((vp) => ranked.some((r) => r.vendorId === vp.userId))
          .map((vp) => sendEmail({ to: vp.user.email, subject: "New job match", template: "jobMatchFound", data: { jobTitle: job.title } })),
      );
    }

    return { jobId: job.id };
  }),

  getMatchedVendors: customerProcedure
    .input(z.object({ jobId: z.string() }))
    .query(async ({ ctx, input }) => {
      const job = await db.job.findUnique({ where: { id: input.jobId } });
      if (!job) throw new TRPCError({ code: "NOT_FOUND", message: "Job not found." });
      if (job.customerId !== ctx.session.user.id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Not your job." });
      }

      const cached = redis ? await redis.get<Array<{ vendorId: string; matchScore: number }>>(cacheKeys.jobMatches(job.id)) : null;
      const cachedIds = cached?.map((c) => c.vendorId) ?? [];

      const matches = cached?.length
        ? cached
        : (await db.jobVendorMatch
            .findMany({ where: { jobId: job.id }, orderBy: { matchScore: "desc" }, take: 10 })
            .then((rows) => rows.map((r) => ({ vendorId: r.vendorId, matchScore: r.matchScore }))));

      const vendorProfiles = await db.vendorProfile.findMany({
        where: { userId: { in: matches.map((m) => m.vendorId) } },
      });

      const byVendorId = new Map(vendorProfiles.map((vp) => [vp.userId, vp]));

      const masked = matches
        .map((m) => {
          const vp = byVendorId.get(m.vendorId);
          if (!vp) return null;
          const safe = maskVendorForCustomer(vp);
          return {
            vendorId: vp.userId,
            turnaroundDays: vp.typicalTurnaroundDays,
            matchScore: m.matchScore,
            isVerified: vp.isVerified,
            ...safe,
          };
        })
        .filter((row): row is NonNullable<typeof row> => row !== null);

      if (redis && (!cached || cachedIds.length === 0) && matches.length) {
        await redis.set(cacheKeys.jobMatches(job.id), matches, { ex: TTL_MATCH });
      }

      return masked;
    }),

  getJobsByCustomer: customerProcedure
    .input(z.object({ status: JobListStatusSchema.default("all") }).merge(PaginationSchema))
    .query(async ({ ctx, input }) => {
      const where = {
        customerId: ctx.session.user.id,
        ...(input.status === "all" ? {} : { status: input.status }),
      } as const;

      const [total, items] = await Promise.all([
        db.job.count({ where }),
        db.job.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip: (input.page - 1) * input.limit,
          take: input.limit,
        }),
      ]);

      return { items, page: input.page, limit: input.limit, total };
    }),

  getJobsByVendor: vendorProcedure
    .input(z.object({ status: JobListStatusSchema.default("all") }).merge(PaginationSchema))
    .query(async ({ ctx, input }) => {
      const whereMatch = {
        vendorId: ctx.session.user.id,
      } as const;

      const matchRows = await db.jobVendorMatch.findMany({
        where: whereMatch,
        select: { jobId: true },
      });

      const jobIds = matchRows.map((m) => m.jobId);
      const where = {
        id: { in: jobIds.length ? jobIds : ["__none__"] },
        ...(input.status === "all" ? {} : { status: input.status }),
      } as const;

      const [total, items] = await Promise.all([
        db.job.count({ where }),
        db.job.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip: (input.page - 1) * input.limit,
          take: input.limit,
          include: { customer: { select: { name: true } } },
        }),
      ]);

      return { items, page: input.page, limit: input.limit, total };
    }),

  getAllJobs: adminProcedure
    .input(z.object({ status: JobListStatusSchema.default("all"), search: z.string().optional() }).merge(PaginationSchema))
    .query(async ({ input }) => {
      const where = {
        ...(input.status === "all" ? {} : { status: input.status }),
        ...(input.search
          ? {
              OR: [
                { title: { contains: input.search, mode: "insensitive" as const } },
                { description: { contains: input.search, mode: "insensitive" as const } },
              ],
            }
          : {}),
      } as const;

      const [total, items] = await Promise.all([
        db.job.count({ where }),
        db.job.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip: (input.page - 1) * input.limit,
          take: input.limit,
          include: { customer: { select: { name: true, email: true } } },
        }),
      ]);

      return { items, page: input.page, limit: input.limit, total };
    }),

  submitQuote: vendorProcedure
    .use(rateLimitType("quoteSubmit"))
    .input(z.object({ jobId: z.string(), price: z.number().int().positive(), turnaroundDays: z.number().int().min(1), notes: z.string().max(2000).optional() }))
    .mutation(async ({ ctx, input }) => {
      const match = await db.jobVendorMatch.findUnique({
        where: { jobId_vendorId: { jobId: input.jobId, vendorId: ctx.session.user.id } },
        include: { job: true },
      });
      if (!match) throw new TRPCError({ code: "FORBIDDEN", message: "You are not matched to this job." });

      const quote = await db.quote.create({
        data: {
          jobId: input.jobId,
          vendorId: ctx.session.user.id,
          price: input.price,
          turnaroundDays: input.turnaroundDays,
          notes: input.notes ?? null,
          status: "PENDING",
        },
      });

      await db.jobVendorMatch.update({
        where: { jobId_vendorId: { jobId: input.jobId, vendorId: ctx.session.user.id } },
        data: { status: "QUOTED" },
      });

      await db.job.update({ where: { id: input.jobId }, data: { status: "QUOTED" } });

      await db.notification.create({
        data: {
          userId: match.job.customerId,
          type: "quote",
          title: "New quote received",
          body: `A vendor submitted a quote for: ${match.job.title}`,
        },
      });

      const customer = await db.user.findUnique({ where: { id: match.job.customerId } });
      if (customer) {
        await sendEmail({
          to: customer.email,
          subject: "New quote received",
          template: "quoteReceived",
          data: { jobTitle: match.job.title },
        });
      }

      return quote;
    }),

  acceptQuote: customerProcedure
    .input(z.object({ quoteId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const quote = await db.quote.findUnique({ where: { id: input.quoteId }, include: { job: true, vendor: true } });
      if (!quote) throw new TRPCError({ code: "NOT_FOUND", message: "Quote not found." });
      if (quote.job.customerId !== ctx.session.user.id) throw new TRPCError({ code: "FORBIDDEN", message: "Not your job." });

      await db.$transaction(async (tx) => {
        await tx.quote.update({ where: { id: quote.id }, data: { status: "ACCEPTED" } });
        await tx.quote.updateMany({
          where: { jobId: quote.jobId, id: { not: quote.id } },
          data: { status: "REJECTED" },
        });
        await tx.job.update({ where: { id: quote.jobId }, data: { status: "CONFIRMED" } });
        await tx.platformTransaction.create({
          data: {
            jobId: quote.jobId,
            vendorId: quote.vendorId,
            jobValue: quote.price,
            feeAmount: Math.round(quote.price * 0.03),
            status: "PENDING",
          },
        });
        await tx.auditLog.create({
          data: { actorId: ctx.session.user.id, action: "QUOTE_ACCEPTED", entity: "Quote", entityId: quote.id, metadata: { jobId: quote.jobId } },
        });
      });

      await db.notification.createMany({
        data: [
          { userId: quote.vendorId, type: "quote", title: "Quote accepted", body: `Your quote was accepted for: ${quote.job.title}` },
          { userId: ctx.session.user.id, type: "job", title: "Job confirmed", body: `You accepted a quote for: ${quote.job.title}` },
        ],
      });

      await sendEmail({ to: quote.vendor.email, subject: "Quote accepted", template: "quoteAccepted", data: { jobTitle: quote.job.title } });

      return { success: true };
    }),

  getJobQuotes: customerProcedure
    .input(z.object({ jobId: z.string() }))
    .query(async ({ ctx, input }) => {
      const job = await db.job.findUnique({
        where: { id: input.jobId },
        include: { quotes: { include: { vendor: { include: { vendorProfile: true } } }, orderBy: { createdAt: "asc" } } },
      });
      if (!job) throw new TRPCError({ code: "NOT_FOUND", message: "Job not found." });
      if (job.customerId !== ctx.session.user.id) throw new TRPCError({ code: "FORBIDDEN", message: "Not your job." });

      const accepted = job.quotes.find((q) => q.status === "ACCEPTED");
      const letter = (idx: number) => String.fromCharCode("A".charCodeAt(0) + idx);

      return job.quotes.map((q, idx) => {
        const businessName = q.vendor.vendorProfile?.businessName ?? "Vendor";
        const vendorLabel =
          accepted && q.id === accepted.id ? businessName : `Vendor ${letter(idx)}`;
        return {
          id: q.id,
          vendorLabel,
          price: q.price,
          turnaroundDays: q.turnaroundDays,
          rating: q.vendor.vendorProfile?.avgRating ?? 0,
          notes: q.notes,
          vendorId: q.vendorId,
          isAccepted: q.status === "ACCEPTED",
        };
      });
    }),

  updateJobStatus: adminEmployeeOrVendorProcedure
    .input(z.object({ jobId: z.string(), status: JobStatusSchema }))
    .mutation(async ({ ctx, input }) => {
      const job = await db.job.findUnique({ where: { id: input.jobId } });
      if (!job) throw new TRPCError({ code: "NOT_FOUND", message: "Job not found." });

      if (ctx.session.user.role === "vendor") {
        const acceptedQuote = await db.quote.findFirst({
          where: { jobId: job.id, vendorId: ctx.session.user.id, status: "ACCEPTED" },
        });
        if (!acceptedQuote) throw new TRPCError({ code: "FORBIDDEN", message: "Not your job." });
      }

      if (!canTransition(job.status, input.status)) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Illegal status transition." });
      }

      const updated = await db.job.update({ where: { id: job.id }, data: { status: input.status } });

      await db.auditLog.create({
        data: { actorId: ctx.session.user.id, action: "JOB_STATUS_UPDATED", entity: "Job", entityId: job.id, metadata: { from: job.status, to: input.status } },
      });

      await db.notification.create({
        data: {
          userId: job.customerId,
          type: "job",
          title: "Job status updated",
          body: `Job "${job.title}" status changed to ${input.status.replaceAll("_", " ")}`,
        },
      });

      return updated;
    }),
});