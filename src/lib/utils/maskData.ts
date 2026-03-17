import type { CustomerProfile, ServiceType, SubscriptionTier, VendorProfile } from "@prisma/client";

export type MaskedVendor = {
  businessName: string;
  city: string;
  state: string;
  avgRating: number;
  services: ServiceType[];
  subscriptionTier: SubscriptionTier;
  totalJobsCompleted: number;
  responseTimeHours: number;
};

export type MaskedCustomer = {
  display: string;
  companyName?: string;
};

type VendorLike = Pick<
  VendorProfile,
  | "businessName"
  | "city"
  | "state"
  | "avgRating"
  | "services"
  | "subscriptionTier"
  | "totalJobsCompleted"
  | "responseTimeHours"
> &
  Partial<{
    phone: string;
    email: string;
    website: string;
    fullAddress: string;
    gstNumber: string;
    ownerName: string;
  }>;

export function maskVendorForCustomer(vendor: VendorLike): MaskedVendor {
  const {
    businessName,
    city,
    state,
    avgRating,
    services,
    subscriptionTier,
    totalJobsCompleted,
    responseTimeHours,
  } = vendor;

  return {
    businessName,
    city,
    state,
    avgRating,
    services,
    subscriptionTier,
    totalJobsCompleted,
    responseTimeHours,
  };
}

export function maskCustomerForVendor(
  customer: Pick<CustomerProfile, "industry" | "city" | "companyName">,
  opts: { revealCompanyName: boolean },
): MaskedCustomer {
  const { industry, city, companyName } = customer;
  const display = `${industry}, ${city}`.trim().replace(/^, |, $/g, "");

  if (opts.revealCompanyName) {
    return { display, companyName };
  }

  return { display };
}