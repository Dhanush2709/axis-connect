import type { UserRole } from '@/types';

export type VendorSubscriptionTier = 'basic' | 'pro' | 'enterprise';

export interface VendorProfile {
  id: string;
  businessName: string;
  services: string[];
  rating: number;
  verified: boolean;
  city: string;
  about: string;
  subscriptionTier: VendorSubscriptionTier;
  primaryAudience?: UserRole;
}
