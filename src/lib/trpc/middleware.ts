import { TRPCError } from "@trpc/server";

import { rateLimit, type RateLimitType } from "@lib/utils/rateLimit";

import { t } from "./server";

export const auditLog = t.middleware(async ({ path, next }) => {
  const result = await next();

  if (process.env.NODE_ENV !== "test") {
    console.info(`[tRPC] ${path}`);
  }

  return result;
});

export const isAuthed = t.middleware(({ ctx, next }) => {
  if (!ctx.session?.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Authentication required." });
  }

  return next({ ctx: { ...ctx, session: ctx.session } });
});

export const isAdmin = t.middleware(({ ctx, next }) => {
  if (ctx.session?.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required." });
  }

  return next();
});

export const isCustomer = t.middleware(({ ctx, next }) => {
  if (ctx.session?.user.role !== "customer") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Customer access required." });
  }
  return next();
});

export const isVendor = t.middleware(({ ctx, next }) => {
  if (ctx.session?.user.role !== "vendor") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Vendor access required." });
  }
  return next();
});

export const isEmployee = t.middleware(({ ctx, next }) => {
  if (ctx.session?.user.role !== "employee") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Employee access required." });
  }
  return next();
});

export const isAdminOrEmployee = t.middleware(({ ctx, next }) => {
  const role = ctx.session?.user.role;
  if (role !== "admin" && role !== "employee") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin or employee access required." });
  }
  return next();
});

export const isAdminEmployeeOrVendor = t.middleware(({ ctx, next }) => {
  const role = ctx.session?.user.role;
  if (role !== "admin" && role !== "employee" && role !== "vendor") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Access denied." });
  }
  return next();
});

export const rateLimitMiddleware = t.middleware(async ({ ctx, path, next }) => {
  const identifier = ctx.session?.user.id ?? ctx.headers.get("x-forwarded-for") ?? "anonymous";
  const result = await rateLimit("apiGeneral", `${path}:${identifier}`);

  if (!result.success) {
    const retrySeconds = Math.max(1, Math.ceil((result.reset.getTime() - Date.now()) / 1000));
    throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: `Rate limit exceeded. Try again in ${retrySeconds}s.` });
  }

  return next();
});

export const rateLimitType = (type: RateLimitType) =>
  t.middleware(async ({ ctx, path, next }) => {
    const identifier = ctx.session?.user.id ?? ctx.headers.get("x-forwarded-for") ?? "anonymous";
    const result = await rateLimit(type, `${path}:${identifier}`);
    if (!result.success) {
      const retrySeconds = Math.max(1, Math.ceil((result.reset.getTime() - Date.now()) / 1000));
      throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: `Rate limit exceeded. Try again in ${retrySeconds}s.` });
    }
    return next();
  });

export const publicProcedure = t.procedure.use(auditLog);
export const protectedProcedure = publicProcedure.use(isAuthed).use(rateLimitMiddleware);
export const adminProcedure = protectedProcedure.use(isAdmin);
export const customerProcedure = protectedProcedure.use(isCustomer);
export const vendorProcedure = protectedProcedure.use(isVendor);
export const employeeProcedure = protectedProcedure.use(isEmployee);
export const adminOrEmployeeProcedure = protectedProcedure.use(isAdminOrEmployee);
export const adminEmployeeOrVendorProcedure = protectedProcedure.use(isAdminEmployeeOrVendor);