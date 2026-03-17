'use client';

import type { ReactNode } from 'react';

import { Box, Stack, Typography } from '@mui/material';

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

export function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
  return (
    <Stack alignItems='flex-start' direction={{ md: 'row', xs: 'column' }} justifyContent='space-between' spacing={2}>
      <Box>
        <Typography variant='h4'>{title}</Typography>
        {subtitle ? <Typography color='text.secondary'>{subtitle}</Typography> : null}
      </Box>
      {actions ? <Box>{actions}</Box> : null}
    </Stack>
  );
}
