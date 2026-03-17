'use client';

import { Skeleton, Stack } from '@mui/material';

export interface LoadingSkeletonProps {
  rows?: number;
  height?: number;
}

export function LoadingSkeleton({ rows = 3, height = 48 }: LoadingSkeletonProps) {
  return (
    <Stack spacing={1.5}>
      {Array.from({ length: rows }).map((_, index) => (
        <Skeleton height={height} key={index} variant='rounded' />
      ))}
    </Stack>
  );
}
