import { z } from "zod";

export const vendorSchema = z.object({
  companyName: z.string().min(2),
  services: z.array(z.string().min(2)).min(1),
  regions: z.array(z.string().min(2)).min(1),
  subscriptionPlan: z.enum(["free", "growth", "premium"]),
});