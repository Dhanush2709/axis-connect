import type { ServiceType } from "../schemas/job.schema";
import type { FullJobValues, SubscriptionTier } from "../types/job.types";

export type VendorWithServices = {
  vendorId: string;
  businessName: string;
  city: string;
  services: ServiceType[];
  avgRating: number; // 0-5
  responseTimeHours: number; // lower is better
  totalJobsCompleted: number;
  subscriptionTier: SubscriptionTier; // FREE | BASIC | PRO
  isVerified: boolean;
  isActive: boolean;
};

export type RankedVendor = VendorWithServices & {
  matchScore: number; // 0-100
};

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export function scoreVendor(vendor: VendorWithServices): number {
  const ratingPoints = clamp((vendor.avgRating / 5) * 35, 0, 35);
  const responsePoints = clamp(((48 - clamp(vendor.responseTimeHours, 0, 48)) / 48) * 25, 0, 25);
  const jobsPoints = clamp((clamp(vendor.totalJobsCompleted, 0, 200) / 200) * 20, 0, 20);
  const subscriptionPoints =
    vendor.subscriptionTier === "PRO" ? 20 : vendor.subscriptionTier === "BASIC" ? 10 : 0;

  return Math.round(ratingPoints + responsePoints + jobsPoints + subscriptionPoints);
}

export function matchVendors(job: Pick<FullJobValues, "serviceType">, vendors: VendorWithServices[]): RankedVendor[] {
  const eligible = vendors.filter(
    (vendor) => vendor.isVerified && vendor.isActive && vendor.services.includes(job.serviceType),
  );

  return eligible
    .map((vendor) => ({ ...vendor, matchScore: scoreVendor(vendor) }))
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 10);
}
