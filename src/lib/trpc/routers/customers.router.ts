import { protectedProcedure } from "../middleware";
import { createTRPCRouter } from "../server";

export const customersRouter = createTRPCRouter({
  dashboard: protectedProcedure.query(async ({ ctx }) => ({ userId: ctx.session?.user.id })),
});