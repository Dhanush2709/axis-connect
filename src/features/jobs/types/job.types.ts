import type { ServiceType } from "../schemas/job.schema";

export type MaterialType =
  | "MILD_STEEL"
  | "STAINLESS_STEEL"
  | "ALUMINUM"
  | "BRASS"
  | "COPPER"
  | "OTHER";

export type UrgencyLevel = "STANDARD" | "URGENT" | "CRITICAL";

export type JobStatus =
  | "OPEN"
  | "QUOTED"
  | "CONFIRMED"
  | "IN_PROGRESS"
  | "DISPATCHED"
  | "DELIVERED"
  | "CANCELLED";

export type BudgetType = "FIXED" | "OPEN_TO_QUOTES";

export type DeliveryMode = "PICKUP" | "DELIVER_TO_VENDOR" | "DELIVER_TO_CUSTOMER";

export type SubscriptionTier = "FREE" | "BASIC" | "PRO";

export type JobStep1Values = {
  title: string;
  serviceType: ServiceType;
  description: string;
  material: MaterialType;
};

export type JobStep2Values = {
  quantity: number;
  surfaceFinish: string;
  specialNotes?: string;
  specFileUrl?: string;
};

export type JobStep3Values = {
  deadline: string;
  urgency: UrgencyLevel;
  budgetType: BudgetType;
  budgetMin?: number;
  budgetMax?: number;
  deliveryCity: string;
  deliveryState: string;
  deliveryMode: DeliveryMode;
};

export type FullJobValues = JobStep1Values & JobStep2Values & JobStep3Values;

export type MaskedVendorCardData = {
  vendorId: string;
  businessName: string;
  city: string;
  avgRating: number;
  turnaroundDays: number;
  services: ServiceType[];
  subscriptionTier: SubscriptionTier;
  totalJobsCompleted: number;
  matchScore: number;
  isVerified: boolean;
};

export type JobQuoteRow = {
  id: string;
  vendorLabel: string;
  price: number;
  turnaroundDays: number;
  rating: number;
  notes?: string | null;
  vendorId: string;
  isAccepted: boolean;
};

export type JobTimelineStage = "CONFIRMED" | "IN_PROGRESS" | "DISPATCHED" | "DELIVERED";

export type JobTimelineEntry = {
  stage: JobTimelineStage;
  completedAt?: string | null;
  actorName?: string | null;
};

export type JobListStatusFilter = JobStatus | "all";

export type JobFilterValues = {
  query: string;
  status: JobListStatusFilter;
};
