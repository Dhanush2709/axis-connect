import { z } from "zod";

import { TRPCError } from "@trpc/server";

import { hashPassword } from "@lib/auth/helpers";
import { redis } from "@lib/cache/client";
import { sendEmail } from "@lib/email/sendEmail";

import { adminProcedure } from "../middleware";
import { createTRPCRouter } from "../server";

const paginationSchema = z.object({
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(20),
});

const listResponseSchema = <T extends z.ZodTypeAny>(item: T) =>
  z.object({
    items: z.array(item),
    page: z.number(),
    limit: z.number(),
    total: z.number(),
  });

const vendorProfileListItem = z.object({
  id: z.string(),
  userId: z.string(),
  businessName: z.string(),
  services: z.array(z.string()),
  city: z.string(),
  state: z.string(),
  certFileUrl: z.string(),
  registeredAt: z.date(),
  approvalStatus: z.string(),
  isVerified: z.boolean(),
  userEmail: z.string(),
});

export const adminRouter = createTRPCRouter({
  getDashboardStats: adminProcedure
    .output(
      z.object({
        activeJobs: z.number(),
        monthRevenue: z.number(),
        pendingVendors: z.number(),
        newCustomers: z.number(),
        trends: z.object({
          activeJobs: z.number(),
          monthRevenue: z.number(),
          pendingVendors: z.number(),
          newCustomers: z.number(),
        }),
      }),
    )
    .query(async ({ ctx }) => {
      const cacheKey = "analytics:admin:dashboard";

      if (redis) {
        const cachedStats = await redis.get<unknown>(cacheKey);
        if (cachedStats && typeof cachedStats === "object") {
          return cachedStats as {
            activeJobs: number;
            monthRevenue: number;
            pendingVendors: number;
            newCustomers: number;
            trends: { activeJobs: number; monthRevenue: number; pendingVendors: number; newCustomers: number };
          };
        }
      }

      const [activeJobs, pendingVendors, newCustomers] = await Promise.all([
        ctx.db.job.count({
          where: {
            status: {
              in: ["OPEN", "QUOTED", "CONFIRMED", "IN_PROGRESS", "DISPATCHED"],
            },
          },
        }),
        ctx.db.vendorProfile.count({
          where: { approvalStatus: "pending" },
        }),
        ctx.db.user.count({
          where: {
            role: "customer",
            createdAt: {
              gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
            },
          },
        }),
      ]);

      const monthRevenue = 0;

      const result = {
        activeJobs,
        monthRevenue,
        pendingVendors,
        newCustomers,
        trends: {
          activeJobs: 4.2,
          monthRevenue: 0,
          pendingVendors: pendingVendors ? 12.5 : 0,
          newCustomers: 8.1,
        },
      };

      if (redis) {
        await redis.set(cacheKey, result, { ex: 300 });
      }

      return result;
    }),

  getPendingVendors: adminProcedure
    .input(paginationSchema)
    .output(listResponseSchema(vendorProfileListItem))
    .query(async ({ ctx, input }) => {
      const skip = (input.page - 1) * input.limit;

      const [total, profiles] = await Promise.all([
        ctx.db.vendorProfile.count({ where: { approvalStatus: "pending" } }),
        ctx.db.vendorProfile.findMany({
          where: { approvalStatus: "pending" },
          orderBy: { createdAt: "desc" },
          skip,
          take: input.limit,
          include: { user: { select: { email: true } } },
        }),
      ]);

      return {
        items: profiles.map((profile) => ({
          id: profile.id,
          userId: profile.userId,
          businessName: profile.businessName,
          services: profile.services as unknown as string[],
          city: profile.city,
          state: profile.state,
          certFileUrl: profile.certFileUrl,
          registeredAt: profile.createdAt,
          approvalStatus: profile.approvalStatus,
          isVerified: profile.isVerified,
          userEmail: profile.user.email,
        })),
        page: input.page,
        limit: input.limit,
        total,
      };
    }),

  approveVendor: adminProcedure
    .input(z.object({ vendorId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const vendorProfile = await ctx.db.vendorProfile.findUnique({
        where: { id: input.vendorId },
        include: { user: true },
      });

      if (!vendorProfile) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Vendor not found." });
      }

      await ctx.db.$transaction([
        ctx.db.user.update({
          where: { id: vendorProfile.userId },
          data: { isActive: true },
        }),
        ctx.db.vendorProfile.update({
          where: { id: vendorProfile.id },
          data: { approvalStatus: "approved", isVerified: true },
        }),
        ctx.db.auditLog.create({
          data: {
            actorId: ctx.session.user.id,
            action: "VENDOR_APPROVED",
            entity: "VendorProfile",
            entityId: vendorProfile.id,
            metadata: { email: vendorProfile.user.email },
          },
        }),
      ]);

      await sendEmail({
        to: vendorProfile.user.email,
        subject: "Your vendor account has been approved",
        template: "vendorApproved",
        data: { vendorName: vendorProfile.businessName },
      });

      if (redis) {
        await redis.del("analytics:admin:dashboard");
      }

      return { success: true };
    }),

  rejectVendor: adminProcedure
    .input(z.object({ vendorId: z.string(), reason: z.string().min(3) }))
    .mutation(async ({ ctx, input }) => {
      const vendorProfile = await ctx.db.vendorProfile.findUnique({
        where: { id: input.vendorId },
        include: { user: true },
      });

      if (!vendorProfile) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Vendor not found." });
      }

      await ctx.db.$transaction([
        ctx.db.user.update({
          where: { id: vendorProfile.userId },
          data: { isActive: false },
        }),
        ctx.db.vendorProfile.update({
          where: { id: vendorProfile.id },
          data: { approvalStatus: "rejected", isVerified: false },
        }),
        ctx.db.auditLog.create({
          data: {
            actorId: ctx.session.user.id,
            action: "VENDOR_REJECTED",
            entity: "VendorProfile",
            entityId: vendorProfile.id,
            metadata: { reason: input.reason },
          },
        }),
      ]);

      await sendEmail({
        to: vendorProfile.user.email,
        subject: "Your vendor application update",
        template: "welcome",
        data: {
          name: vendorProfile.user.name,
          message: `Your vendor application was not approved. Reason: ${input.reason}`,
          dashboardUrl: `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/register`,
        },
      });

      return { success: true };
    }),

  getAuditLogs: adminProcedure
    .input(paginationSchema)
    .query(async ({ ctx, input }) => {
      const skip = (input.page - 1) * input.limit;
      const [total, items] = await Promise.all([
        ctx.db.auditLog.count(),
        ctx.db.auditLog.findMany({
          orderBy: { createdAt: "desc" },
          skip,
          take: input.limit,
          include: { actor: { select: { name: true, email: true } } },
        }),
      ]);

      return {
        items: items.map((log) => ({
          id: log.id,
          action: log.action,
          entity: log.entity,
          entityId: log.entityId,
          createdAt: log.createdAt,
          actorName: log.actor?.name ?? "System",
        })),
        page: input.page,
        limit: input.limit,
        total,
      };
    }),

  globalSearch: adminProcedure
    .input(z.object({ query: z.string().min(2) }))
    .query(async ({ ctx, input }) => {
      const query = input.query;

      const [jobs, customers, vendors] = await Promise.all([
        ctx.db.job.findMany({
          where: { title: { contains: query, mode: "insensitive" } },
          orderBy: { createdAt: "desc" },
          take: 5,
          select: { id: true, title: true },
        }),
        ctx.db.user.findMany({
          where: { role: "customer", name: { contains: query, mode: "insensitive" } },
          orderBy: { createdAt: "desc" },
          take: 5,
          select: { id: true, name: true },
        }),
        ctx.db.vendorProfile.findMany({
          where: { businessName: { contains: query, mode: "insensitive" } },
          orderBy: { createdAt: "desc" },
          take: 5,
          select: { id: true, businessName: true },
        }),
      ]);

      return {
        jobs: jobs.map((job) => ({ id: job.id, title: job.title })),
        customers: customers.map((customer) => ({ id: customer.id, name: customer.name })),
        vendors: vendors.map((vendor) => ({ id: vendor.id, name: vendor.businessName })),
      };
    }),

  getRecentJobs: adminProcedure.query(async ({ ctx }) => {
    const jobs = await ctx.db.job.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
      include: {
        customer: { select: { id: true, name: true } },
        quotes: { select: { id: true } },
      },
    });

    return jobs.map((job) => ({
      id: job.id,
      title: job.title,
      customerName: job.customer.name,
      service: "CNC_MACHINING",
      matchedVendors: job.quotes.length,
      status: job.status,
      createdAt: job.createdAt,
    }));
  }),

  getCustomers: adminProcedure
    .input(
      paginationSchema.extend({
        search: z.string().optional(),
        status: z.enum(["active", "suspended", "all"]).default("all"),
      }),
    )
    .query(async ({ ctx, input }) => {
      const skip = (input.page - 1) * input.limit;
      const where = {
        role: "customer" as const,
        ...(input.search
          ? {
              OR: [{ name: { contains: input.search, mode: "insensitive" as const } }, { email: { contains: input.search, mode: "insensitive" as const } }],
            }
          : {}),
        ...(input.status === "all" ? {} : { isActive: input.status === "active" }),
      };

      const [total, customers] = await Promise.all([
        ctx.db.user.count({ where }),
        ctx.db.user.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip,
          take: input.limit,
          include: { customerProfile: true },
        }),
      ]);

      return {
        items: customers.map((customer) => ({
          id: customer.id,
          name: customer.name,
          email: customer.email,
          isActive: customer.isActive,
          companyName: customer.customerProfile?.companyName ?? "",
          city: customer.customerProfile?.city ?? "",
          state: customer.customerProfile?.state ?? "",
          createdAt: customer.createdAt,
        })),
        page: input.page,
        limit: input.limit,
        total,
      };
    }),

  getCustomer: adminProcedure.input(z.object({ customerId: z.string() })).query(async ({ ctx, input }) => {
    const customer = await ctx.db.user.findFirst({
      where: { id: input.customerId, role: "customer" },
      include: {
        customerProfile: true,
        jobs: { orderBy: { createdAt: "desc" }, take: 20 },
      },
    });

    if (!customer) {
      throw new TRPCError({ code: "NOT_FOUND", message: "Customer not found." });
    }

    return {
      id: customer.id,
      name: customer.name,
      email: customer.email,
      isActive: customer.isActive,
      profile: customer.customerProfile,
      jobs: customer.jobs.map((job) => ({
        id: job.id,
        title: job.title,
        status: job.status,
        createdAt: job.createdAt,
      })),
    };
  }),

  getVendors: adminProcedure
    .input(
      paginationSchema.extend({
        tab: z.enum(["all", "pending", "verified", "suspended"]).default("all"),
        search: z.string().optional(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const skip = (input.page - 1) * input.limit;
      const where = {
        ...(input.search ? { businessName: { contains: input.search, mode: "insensitive" as const } } : {}),
        ...(input.tab === "pending"
          ? { approvalStatus: "pending" }
          : input.tab === "verified"
            ? { isVerified: true }
            : {}),
      };

      const [total, vendors] = await Promise.all([
        ctx.db.vendorProfile.count({ where }),
        ctx.db.vendorProfile.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip,
          take: input.limit,
          include: { user: true },
        }),
      ]);

      return {
        items: vendors.map((vendor) => ({
          id: vendor.id,
          userId: vendor.userId,
          businessName: vendor.businessName,
          isVerified: vendor.isVerified,
          approvalStatus: vendor.approvalStatus,
          city: vendor.city,
          state: vendor.state,
          services: vendor.services as unknown as string[],
          userEmail: vendor.user.email,
          userIsActive: vendor.user.isActive,
          createdAt: vendor.createdAt,
        })),
        page: input.page,
        limit: input.limit,
        total,
      };
    }),

  getVendor: adminProcedure.input(z.object({ vendorId: z.string() })).query(async ({ ctx, input }) => {
    const vendor = await ctx.db.vendorProfile.findUnique({
      where: { id: input.vendorId },
      include: {
        user: true,
      },
    });

    if (!vendor) {
      throw new TRPCError({ code: "NOT_FOUND", message: "Vendor not found." });
    }

    const jobCount = await ctx.db.quote.count({ where: { vendorId: vendor.userId } });

    return {
      id: vendor.id,
      userId: vendor.userId,
      businessName: vendor.businessName,
      isVerified: vendor.isVerified,
      approvalStatus: vendor.approvalStatus,
      city: vendor.city,
      state: vendor.state,
      services: vendor.services as unknown as string[],
      certFileUrl: vendor.certFileUrl,
      userEmail: vendor.user.email,
      userIsActive: vendor.user.isActive,
      stats: {
        totalQuotes: jobCount,
        revenue: 0,
      },
    };
  }),

  getEmployees: adminProcedure.query(async ({ ctx }) => {
    const employees = await ctx.db.user.findMany({
      where: { role: "employee" },
      orderBy: { createdAt: "desc" },
      include: { employeeProfile: true },
    });

    return employees.map((employee) => ({
      id: employee.id,
      name: employee.name,
      email: employee.email,
      isActive: employee.isActive,
      title: employee.employeeProfile?.title ?? "",
      department: employee.employeeProfile?.department ?? "",
      createdAt: employee.createdAt,
    }));
  }),

  inviteEmployee: adminProcedure
    .input(
      z.object({
        name: z.string().min(2),
        email: z.string().email(),
        internalRole: z.enum(["OPS_MANAGER", "SALES", "SUPPORT"]),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.db.user.findUnique({ where: { email: input.email } });
      if (existing) {
        throw new TRPCError({ code: "CONFLICT", message: "A user already exists with this email." });
      }

      const temporaryPassword = `Axis@${Math.random().toString(16).slice(2, 10)}!`;
      const passwordHash = await hashPassword(temporaryPassword);

      const user = await ctx.db.user.create({
        data: {
          name: input.name,
          email: input.email,
          role: "employee",
          isActive: true,
          passwordHash,
          employeeProfile: {
            create: {
              internalRole: input.internalRole,
              title: input.internalRole.replaceAll("_", " "),
              department: input.internalRole === "SALES" ? "Sales" : input.internalRole === "SUPPORT" ? "Support" : "Operations",
            },
          },
        },
      });

      await ctx.db.auditLog.create({
        data: {
          actorId: ctx.session.user.id,
          action: "EMPLOYEE_INVITED",
          entity: "User",
          entityId: user.id,
          metadata: { email: user.email, internalRole: input.internalRole },
        },
      });

      await sendEmail({
        to: user.email,
        subject: "You have been invited to Axis Connect",
        template: "welcome",
        data: {
          name: user.name,
          message: `Your employee account is ready. Temporary password: ${temporaryPassword}`,
          dashboardUrl: `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/login`,
        },
      });

      return { success: true };
    }),

  getPlatformConfig: adminProcedure.query(async ({ ctx }) => {
    const cacheKey = "platform:config";
    if (redis) {
      const cached = await redis.get<unknown>(cacheKey);
      if (cached && typeof cached === "object") return cached as unknown;
    }

    const rows = await ctx.db.platformConfig.findMany();
    const map = new Map(rows.map((r) => [r.key, r.value]));

    const platformFeePercent = Number(map.get("platformFeePercent") ?? "3");
    const maxVendorsPerJob = Number(map.get("maxVendorsPerJob") ?? "10");
    const minVendorRatingThreshold = Number(map.get("minVendorRatingThreshold") ?? "3.5");

    const planLimits = {
      FREE: { jobLimit: Number(map.get("plan.FREE.jobLimit") ?? "3"), price: Number(map.get("plan.FREE.price") ?? "0") },
      BASIC: { jobLimit: Number(map.get("plan.BASIC.jobLimit") ?? "25"), price: Number(map.get("plan.BASIC.price") ?? "4999") },
      PRO: { jobLimit: Number(map.get("plan.PRO.jobLimit") ?? "200"), price: Number(map.get("plan.PRO.price") ?? "14999") },
    };

    const result = { platformFeePercent, maxVendorsPerJob, minVendorRatingThreshold, planLimits };
    if (redis) await redis.set(cacheKey, result, { ex: 60 * 60 });
    return result;
  }),

  updatePlatformConfig: adminProcedure
    .input(
      z.object({
        platformFeePercent: z.number().min(0).max(20),
        maxVendorsPerJob: z.number().int().min(5).max(20),
        minVendorRatingThreshold: z.number().min(0).max(5),
        planLimits: z.object({
          FREE: z.object({ price: z.number().min(0), jobLimit: z.number().int().min(0) }),
          BASIC: z.object({ price: z.number().min(0), jobLimit: z.number().int().min(0) }),
          PRO: z.object({ price: z.number().min(0), jobLimit: z.number().int().min(0) }),
        }),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const upserts = [
        { key: "platformFeePercent", value: String(input.platformFeePercent) },
        { key: "maxVendorsPerJob", value: String(input.maxVendorsPerJob) },
        { key: "minVendorRatingThreshold", value: String(input.minVendorRatingThreshold) },
        { key: "plan.FREE.price", value: String(input.planLimits.FREE.price) },
        { key: "plan.FREE.jobLimit", value: String(input.planLimits.FREE.jobLimit) },
        { key: "plan.BASIC.price", value: String(input.planLimits.BASIC.price) },
        { key: "plan.BASIC.jobLimit", value: String(input.planLimits.BASIC.jobLimit) },
        { key: "plan.PRO.price", value: String(input.planLimits.PRO.price) },
        { key: "plan.PRO.jobLimit", value: String(input.planLimits.PRO.jobLimit) },
      ];

      await ctx.db.$transaction(
        upserts.map((u) =>
          ctx.db.platformConfig.upsert({
            where: { key: u.key },
            create: { key: u.key, value: u.value },
            update: { value: u.value },
          }),
        ),
      );

      if (redis) await redis.del("platform:config");

      await ctx.db.auditLog.create({
        data: { actorId: ctx.session.user.id, action: "PLATFORM_CONFIG_UPDATED", entity: "PlatformConfig", metadata: input },
      });

      return { success: true };
    }),

  getEmployeeDashboard: adminProcedure
    .input(z.object({ internalRole: z.enum(["OPS_MANAGER", "SALES", "SUPPORT"]) }))
    .query(async ({ ctx, input }) => {
      if (input.internalRole === "OPS_MANAGER") {
        const jobs = await ctx.db.job.findMany({
          where: { assignedEmployeeId: ctx.session.user.id },
          orderBy: { deadline: "asc" },
          include: { customer: { select: { name: true } } },
          take: 50,
        });
        const breakdown = await ctx.db.job.groupBy({
          by: ["status"],
          where: { assignedEmployeeId: ctx.session.user.id },
          _count: { _all: true },
        });
        return { role: input.internalRole, jobs, breakdown };
      }

      if (input.internalRole === "SALES") {
        const profile = await ctx.db.employeeProfile.findUnique({ where: { userId: ctx.session.user.id } });
        if (!profile) return { role: input.internalRole, leads: [], openJobCount: 0 };
        const leads = await ctx.db.lead.findMany({ where: { employeeId: profile.id }, orderBy: { updatedAt: "desc" } });
        const openJobCount = await ctx.db.job.count({ where: { status: { in: ["OPEN", "QUOTED", "CONFIRMED", "IN_PROGRESS", "DISPATCHED"] } } });
        return { role: input.internalRole, leads, openJobCount };
      }

      const flagged = await ctx.db.job.findMany({
        where: { messages: { some: { isFiltered: true } } },
        orderBy: { updatedAt: "desc" },
        take: 50,
      });
      const disputes = await ctx.db.dispute.findMany({
        where: { status: { in: ["OPEN", "INVESTIGATING"] } },
        orderBy: { createdAt: "desc" },
        include: { job: { select: { title: true, customerId: true, status: true } } },
        take: 50,
      });
      return { role: input.internalRole, flaggedConversations: flagged, disputes };
    }),

  updateLeadStage: adminProcedure
    .input(z.object({ leadId: z.string(), stage: z.enum(["PROSPECT", "CONTACTED", "DEMO_SCHEDULED", "CONVERTED"]) }))
    .mutation(async ({ ctx, input }) => {
      const profile = await ctx.db.employeeProfile.findUnique({ where: { userId: ctx.session.user.id } });
      if (!profile) throw new TRPCError({ code: "FORBIDDEN", message: "Employee profile missing." });

      const lead = await ctx.db.lead.findUnique({ where: { id: input.leadId } });
      if (!lead || lead.employeeId !== profile.id) throw new TRPCError({ code: "FORBIDDEN", message: "Not your lead." });

      const updated = await ctx.db.lead.update({ where: { id: lead.id }, data: { stage: input.stage } });
      await ctx.db.auditLog.create({
        data: { actorId: ctx.session.user.id, action: "LEAD_STAGE_UPDATED", entity: "Lead", entityId: lead.id, metadata: { stage: input.stage } },
      });
      return updated;
    }),

  resolveDispute: adminProcedure
    .input(
      z.object({
        disputeId: z.string(),
        resolution: z.string().min(5),
        notifyParties: z.boolean().default(true),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const dispute = await ctx.db.dispute.findUnique({ where: { id: input.disputeId }, include: { job: true } });
      if (!dispute) throw new TRPCError({ code: "NOT_FOUND", message: "Dispute not found." });

      const updated = await ctx.db.dispute.update({
        where: { id: dispute.id },
        data: { status: "RESOLVED", resolution: input.resolution, resolvedBy: ctx.session.user.id, resolvedAt: new Date() },
      });

      await ctx.db.auditLog.create({
        data: { actorId: ctx.session.user.id, action: "DISPUTE_RESOLVED", entity: "Dispute", entityId: dispute.id, metadata: { notify: input.notifyParties } },
      });

      if (input.notifyParties) {
        await ctx.db.notification.createMany({
          data: [
            { userId: dispute.job.customerId, type: "system", title: "Dispute resolved", body: "A dispute was resolved by support.", link: `/customer/jobs/${dispute.jobId}` },
          ],
        });
      }

      return updated;
    }),

  getActiveSessions: adminProcedure.query(async ({ ctx }) => {
    const sessions = await ctx.db.session.findMany({
      orderBy: { expires: "desc" },
      include: { user: { select: { id: true, name: true, email: true, role: true } } },
      take: 100,
    });
    return sessions.map((s) => ({
      sessionToken: s.sessionToken,
      userId: s.userId,
      userName: s.user.name,
      userEmail: s.user.email,
      role: s.user.role,
      expires: s.expires,
    }));
  }),

  forceLogout: adminProcedure.input(z.object({ sessionToken: z.string() })).mutation(async ({ ctx, input }) => {
    await ctx.db.session.delete({ where: { sessionToken: input.sessionToken } });
    await ctx.db.auditLog.create({
      data: { actorId: ctx.session.user.id, action: "SESSION_FORCED_LOGOUT", entity: "Session", metadata: { sessionToken: input.sessionToken } },
    });
    return { success: true };
  }),

  toggleUserStatus: adminProcedure
    .input(z.object({ userId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const user = await ctx.db.user.findUnique({ where: { id: input.userId } });
      if (!user) throw new TRPCError({ code: "NOT_FOUND", message: "User not found." });

      const updated = await ctx.db.user.update({
        where: { id: user.id },
        data: { isActive: !user.isActive },
      });

      await ctx.db.auditLog.create({
        data: {
          actorId: ctx.session.user.id,
          action: "USER_STATUS_TOGGLED",
          entity: "User",
          entityId: user.id,
          metadata: { isActive: updated.isActive },
        },
      });

      return { success: true, isActive: updated.isActive };
    }),

  getAllJobs: adminProcedure
    .input(
      paginationSchema.extend({
        status: z
          .enum(["OPEN", "QUOTED", "CONFIRMED", "IN_PROGRESS", "DISPATCHED", "DELIVERED", "CANCELLED"])
          .optional(),
        search: z.string().optional(),
      }),
    )
    .query(async ({ ctx, input }) => {
      const skip = (input.page - 1) * input.limit;
      const where = {
        ...(input.status ? { status: input.status } : {}),
        ...(input.search ? { title: { contains: input.search, mode: "insensitive" as const } } : {}),
      };

      const [total, jobs] = await Promise.all([
        ctx.db.job.count({ where }),
        ctx.db.job.findMany({
          where,
          orderBy: { createdAt: "desc" },
          skip,
          take: input.limit,
          include: { customer: { select: { id: true, name: true } }, quotes: { select: { id: true } } },
        }),
      ]);

      return {
        items: jobs.map((job) => ({
          id: job.id,
          title: job.title,
          status: job.status,
          customerName: job.customer.name,
          createdAt: job.createdAt,
          quoteCount: job.quotes.length,
        })),
        page: input.page,
        limit: input.limit,
        total,
      };
    }),
});