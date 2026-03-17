'use client';

import { Chip } from '@mui/material';

import type { VendorSubscriptionTier } from '../types/vendor.types';

const colorMap: Record<VendorSubscriptionTier, 'default' | 'primary' | 'secondary'> = {
  basic: 'default',
  pro: 'primary',
  enterprise: 'secondary',
};

export interface SubscriptionBadgeProps {
  tier: VendorSubscriptionTier;
}

export function SubscriptionBadge({ tier }: SubscriptionBadgeProps) {
  return <Chip color={colorMap[tier]} label={tier} size='small' sx={{ textTransform: 'capitalize' }} />;
}
