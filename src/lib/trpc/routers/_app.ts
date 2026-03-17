import { createTRPCRouter } from "../server";
import { adminRouter } from "./admin.router";
import { analyticsRouter } from "./analytics.router";
import { authRouter } from "./auth.router";
import { customersRouter } from "./customers.router";
import { jobsRouter } from "./jobs.router";
import { messagesRouter } from "./messages.router";
import { notificationsRouter } from "./notifications.router";
import { vendorsRouter } from "./vendors.router";

export const appRouter = createTRPCRouter({
  admin: adminRouter,
  analytics: analyticsRouter,
  auth: authRouter,
  customers: customersRouter,
  jobs: jobsRouter,
  messages: messagesRouter,
  notifications: notificationsRouter,
  vendors: vendorsRouter,
});

export type AppRouter = typeof appRouter;