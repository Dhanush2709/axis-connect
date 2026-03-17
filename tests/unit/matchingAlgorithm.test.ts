import { describe, expect, it } from "vitest";

import { scoreVendor } from "@features/jobs/utils/matchingAlgorithm";

describe("scoreVendor", () => {
  it("returns a numeric score", () => {
    const score = scoreVendor({
      vendorId: "vendor_1",
      businessName: "Axis Precision Works",
      city: "Pune",
      services: ["ZINC_PLATING"],
      avgRating: 4.7,
      responseTimeHours: 4,
      totalJobsCompleted: 120,
      subscriptionTier: "PRO",
      isVerified: true,
      isActive: true,
    });
    expect(typeof score).toBe("number");
  });
});