import { z } from "zod";

export const quoteSchema = z.object({
  jobId: z.string().cuid(),
  amount: z.number().positive(),
  turnaroundDays: z.number().int().positive(),
  notes: z.string().max(2000).optional(),
});