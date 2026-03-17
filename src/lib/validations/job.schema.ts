import { z } from "zod";

export const jobSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(20),
  budgetMin: z.number().nonnegative(),
  budgetMax: z.number().positive(),
  location: z.string().min(2),
});