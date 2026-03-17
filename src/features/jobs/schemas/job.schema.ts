import { z } from "zod";

export const ServiceTypeSchema = z.enum([
  "ZINC_PLATING",
  "NICKEL_PLATING",
  "CHROME_PLATING",
  "COPPER_PLATING",
  "POWDER_COATING",
  "ANODIZING",
  "PHOSPHATING",
  "OTHER",
]);

export type ServiceType = z.infer<typeof ServiceTypeSchema>;

export const MaterialTypeSchema = z.enum([
  "MILD_STEEL",
  "STAINLESS_STEEL",
  "ALUMINUM",
  "BRASS",
  "COPPER",
  "OTHER",
]);

export const UrgencyLevelSchema = z.enum(["STANDARD", "URGENT", "CRITICAL"]);
export const JobStatusSchema = z.enum([
  "OPEN",
  "QUOTED",
  "CONFIRMED",
  "IN_PROGRESS",
  "DISPATCHED",
  "DELIVERED",
  "CANCELLED",
]);

export const JobStep1Schema = z.object({
  title: z.string().min(3),
  serviceType: ServiceTypeSchema,
  description: z.string().min(20).max(500),
  material: MaterialTypeSchema,
});

export const JobStep2Schema = z.object({
  quantity: z.coerce.number().int().positive(),
  surfaceFinish: z.string().min(2),
  specialNotes: z.string().max(2000).optional(),
  specFileUrl: z.string().url().optional(),
});

export const JobStep3Schema = z.object({
  deadline: z.string().min(6),
  urgency: UrgencyLevelSchema,
  budgetType: z.enum(["FIXED", "OPEN_TO_QUOTES"]),
  budgetMin: z.coerce.number().nonnegative().optional(),
  budgetMax: z.coerce.number().nonnegative().optional(),
  deliveryCity: z.string().min(2),
  deliveryState: z.string().min(2),
  deliveryMode: z.enum(["PICKUP", "DELIVER_TO_VENDOR", "DELIVER_TO_CUSTOMER"]),
});

export const FullJobSchema = JobStep1Schema.and(JobStep2Schema).and(JobStep3Schema).superRefine((value, ctx) => {
  if (value.budgetType === "FIXED") {
    if (typeof value.budgetMin !== "number" || typeof value.budgetMax !== "number") {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Budget min/max are required for fixed budget.", path: ["budgetMin"] });
      return;
    }
    if (value.budgetMin > value.budgetMax) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Budget min must be <= max.", path: ["budgetMin"] });
    }
  }
});

export type JobStep1Input = z.infer<typeof JobStep1Schema>;
export type JobStep2Input = z.infer<typeof JobStep2Schema>;
export type JobStep3Input = z.infer<typeof JobStep3Schema>;
export type FullJobInput = z.infer<typeof FullJobSchema>;
