'use client';

import type { ReactNode } from 'react';

import { Box, Stack, Typography } from '@mui/material';

export interface EmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <Stack alignItems='center' spacing={2} sx={{ border: '1px dashed divider', borderRadius: 4, p: 5, textAlign: 'center' }}>
      <Typography variant='h6'>{title}</Typography>
      <Typography color='text.secondary' sx={{ maxWidth: 520 }}>
        {description}
      </Typography>
      {action ? <Box>{action}</Box> : null}
    </Stack>
  );
}
