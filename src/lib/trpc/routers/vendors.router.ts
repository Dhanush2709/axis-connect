import { vendorSchema } from "@lib/validations/vendor.schema";

import { protectedProcedure } from "../middleware";
import { createTRPCRouter } from "../server";

export const vendorsRouter = createTRPCRouter({
  list: protectedProcedure.query(async () => []),
  updateProfile: protectedProcedure.input(vendorSchema).mutation(async ({ input }) => input),
});