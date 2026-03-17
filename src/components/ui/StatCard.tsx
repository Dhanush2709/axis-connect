'use client';

import { Card, CardContent, Stack, Typography } from '@mui/material';

export interface StatCardProps {
  label: string;
  value: string;
  helperText?: string;
}

export function StatCard({ label, value, helperText }: StatCardProps) {
  return (
    <Card>
      <CardContent>
        <Stack spacing={1}>
          <Typography color='text.secondary' variant='body2'>
            {label}
          </Typography>
          <Typography variant='h5'>{value}</Typography>
          {helperText ? (
            <Typography color='text.secondary' variant='body2'>
              {helperText}
            </Typography>
          ) : null}
        </Stack>
      </CardContent>
    </Card>
  );
}
