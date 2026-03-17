import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { filterMessageContent } from "@/features/messaging/utils/messageFilter";

import { protectedProcedure, adminProcedure, rateLimitType } from "../middleware";
import { createTRPCRouter } from "../server";

export const messagesRouter = createTRPCRouter({
  sendMessage: protectedProcedure
    .use(rateLimitType("messageSend"))
    .input(z.object({ jobId: z.string(), receiverId: z.string().optional(), content: z.string().min(1).max(1000) }))
    .mutation(async ({ ctx, input }) => {
      const job = await ctx.db.job.findUnique({
        where: { id: input.jobId },
        include: { vendorMatches: { select: { vendorId: true } } },
      });
      if (!job) throw new TRPCError({ code: "NOT_FOUND", message: "Job not found." });

      const senderId = ctx.session.user.id;
      const isOwner = job.customerId === senderId;
      const isMatchedVendor = job.vendorMatches.some((m) => m.vendorId === senderId);
      if (!isOwner && !isMatchedVendor) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Not a participant in this job." });
      }

      const receiverId = (() => {
        if (!isOwner) return job.customerId;
        if (input.receiverId) return input.receiverId;
        return job.vendorMatches.length === 1 ? job.vendorMatches[0]?.vendorId ?? null : null;
      })();

      if (!receiverId) throw new TRPCError({ code: "BAD_REQUEST", message: "Receiver is required for this job." });

      if (isOwner && !job.vendorMatches.some((m) => m.vendorId === receiverId)) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Receiver is not a matched vendor for this job." });
      }

      const filtered = filterMessageContent(input.content);

      const message = await ctx.db.message.create({
        data: {
          jobId: job.id,
          senderId,
          receiverId,
          content: filtered.filtered,
          isFiltered: filtered.wasFiltered,
          removedTypes: filtered.removedTypes,
        },
      });

      if (filtered.wasFiltered) {
        await ctx.db.auditLog.create({
          data: {
            actorId: senderId,
            action: "MESSAGE_FILTERED",
            entity: "Message",
            entityId: message.id,
            metadata: { removedTypes: filtered.removedTypes, originalLength: input.content.length, jobId: job.id },
          },
        });
      }

      await ctx.db.notification.create({
        data: {
          userId: receiverId,
          type: "job",
          title: "New message",
          body: filtered.wasFiltered ? "You received a message (contact info removed)." : "You received a new message.",
          link: `/customer/jobs/${job.id}/messages`,
        },
      });

      return message;
    }),

  getJobMessages: protectedProcedure
    .input(z.object({ jobId: z.string(), cursor: z.string().nullish() }))
    .query(async ({ ctx, input }) => {
      const job = await ctx.db.job.findUnique({
        where: { id: input.jobId },
        include: { vendorMatches: { select: { vendorId: true } } },
      });
      if (!job) throw new TRPCError({ code: "NOT_FOUND", message: "Job not found." });

      const userId = ctx.session.user.id;
      const isOwner = job.customerId === userId;
      const isMatchedVendor = job.vendorMatches.some((m) => m.vendorId === userId);
      if (!isOwner && !isMatchedVendor) throw new TRPCError({ code: "FORBIDDEN", message: "Not a participant." });

      const take = 50;
      const messages = await ctx.db.message.findMany({
        where: { jobId: job.id },
        orderBy: { createdAt: "desc" },
        take: take + 1,
        ...(input.cursor ? { cursor: { id: input.cursor }, skip: 1 } : {}),
      });

      const nextCursor = messages.length > take ? messages.pop()!.id : null;
      return { items: messages.reverse(), nextCursor };
    }),

  markMessagesRead: protectedProcedure
    .input(z.object({ jobId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;
      await ctx.db.message.updateMany({
        where: { jobId: input.jobId, receiverId: userId, isRead: false },
        data: { isRead: true },
      });
      return { success: true };
    }),

  getConversationList: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.session.user.id;

    const jobIds = await ctx.db.message.findMany({
      where: { OR: [{ senderId: userId }, { receiverId: userId }] },
      distinct: ["jobId"],
      select: { jobId: true },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    const jobs = await ctx.db.job.findMany({
      where: { id: { in: jobIds.map((j) => j.jobId) } },
      include: {
        messages: { orderBy: { createdAt: "desc" }, take: 1 },
      },
    });

    const unread = await ctx.db.message.groupBy({
      by: ["jobId"],
      where: { receiverId: userId, isRead: false },
      _count: { _all: true },
    });
    const unreadByJob = new Map(unread.map((u) => [u.jobId, u._count._all]));

    return jobs
      .map((job) => ({
        jobId: job.id,
        jobTitle: job.title,
        lastMessage: job.messages[0]?.content ?? "",
        lastActivityAt: job.messages[0]?.createdAt ?? job.updatedAt,
        unreadCount: unreadByJob.get(job.id) ?? 0,
      }))
      .sort((a, b) => b.lastActivityAt.getTime() - a.lastActivityAt.getTime());
  }),

  getAllConversations: adminProcedure.query(async ({ ctx }) => {
    const jobs = await ctx.db.job.findMany({
      orderBy: { updatedAt: "desc" },
      include: {
        customer: { select: { name: true, email: true } },
        vendorMatches: { select: { vendorId: true } },
        messages: { select: { id: true, isFiltered: true, createdAt: true }, orderBy: { createdAt: "desc" } },
      },
      take: 200,
    });

    return jobs.map((job) => ({
      jobId: job.id,
      jobTitle: job.title,
      customerName: job.customer.name,
      vendorCount: job.vendorMatches.length,
      totalMessages: job.messages.length,
      filteredCount: job.messages.filter((m) => m.isFiltered).length,
      lastActivityAt: job.messages[0]?.createdAt ?? job.updatedAt,
    }));
  }),

  getJobMessagesAdmin: adminProcedure
    .input(z.object({ jobId: z.string(), cursor: z.string().nullish() }))
    .query(async ({ ctx, input }) => {
      const take = 50;
      const messages = await ctx.db.message.findMany({
        where: { jobId: input.jobId },
        orderBy: { createdAt: "desc" },
        take: take + 1,
        ...(input.cursor ? { cursor: { id: input.cursor }, skip: 1 } : {}),
        include: { sender: { select: { id: true, name: true, role: true } }, receiver: { select: { id: true, name: true, role: true } } },
      });
      const nextCursor = messages.length > take ? messages.pop()!.id : null;
      return { items: messages.reverse(), nextCursor };
    }),

  getUnreadCount: protectedProcedure.query(async ({ ctx }) => {
    const count = await ctx.db.message.count({ where: { receiverId: ctx.session.user.id, isRead: false } });
    return count;
  }),

  flagConversation: adminProcedure
    .input(z.object({ jobId: z.string(), reason: z.string().min(3).max(500) }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db.auditLog.create({
        data: {
          actorId: ctx.session.user.id,
          action: "CONVERSATION_FLAGGED",
          entity: "Job",
          entityId: input.jobId,
          metadata: { reason: input.reason },
        },
      });
      return { success: true };
    }),
});