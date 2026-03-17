import { describe, expect, it } from "vitest";

import { jobSchema } from "@lib/validations/job.schema";

describe("jobs router", () => {
  it("accepts a valid job payload shape", () => {
    const parsed = jobSchema.safeParse({
      title: "CNC fabrication",
      description: "Need a vendor to fabricate precision parts with a ten day turnaround.",
      budgetMin: 100000,
      budgetMax: 200000,
      location: "Pune",
    });

    expect(parsed.success).toBe(true);
  });
});