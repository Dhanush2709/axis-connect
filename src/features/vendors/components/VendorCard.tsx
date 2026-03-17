'use client';

import { Card, CardContent, Chip, Stack, Typography } from '@mui/material';

import type { VendorProfile } from '../types/vendor.types';

export interface VendorCardProps {
  vendor: VendorProfile;
}

export function VendorCard({ vendor }: VendorCardProps) {
  return (
    <Card>
      <CardContent>
        <Stack spacing={1.5}>
          <Stack alignItems='center' direction='row' justifyContent='space-between'>
            <Typography variant='h6'>{vendor.businessName}</Typography>
            <Chip color={vendor.verified ? 'success' : 'default'} label={vendor.verified ? 'Verified' : 'Pending'} size='small' />
          </Stack>
          <Typography color='text.secondary'>
            {vendor.city} ? Rating {vendor.rating.toFixed(1)}
          </Typography>
          <Typography color='text.secondary'>{vendor.about}</Typography>
        </Stack>
      </CardContent>
    </Card>
  );
}
