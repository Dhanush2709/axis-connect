'use client';

import { Drawer, Stack, Typography } from '@mui/material';

import { SubscriptionBadge } from './SubscriptionBadge';
import type { VendorProfile } from '../types/vendor.types';

export interface VendorDetailDrawerProps {
  open: boolean;
  vendor: VendorProfile | null;
  onClose: () => void;
}

export function VendorDetailDrawer({ open, vendor, onClose }: VendorDetailDrawerProps) {
  return (
    <Drawer anchor='right' onClose={onClose} open={open}>
      <Stack spacing={2} sx={{ p: 3, width: 360 }}>
        <Typography variant='h6'>{vendor?.businessName ?? 'Vendor details'}</Typography>
        {vendor ? <SubscriptionBadge tier={vendor.subscriptionTier} /> : null}
        <Typography color='text.secondary'>{vendor?.about ?? 'Use this drawer for deeper service and compliance details.'}</Typography>
      </Stack>
    </Drawer>
  );
}
