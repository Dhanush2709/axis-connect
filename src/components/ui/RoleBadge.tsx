'use client';

import { Chip } from '@mui/material';

import type { UserRole } from '@/types';

const roleColorMap: Record<UserRole, 'default' | 'primary' | 'secondary' | 'success' | 'warning'> = {
  admin: 'secondary',
  customer: 'primary',
  vendor: 'success',
  employee: 'warning',
};

export interface RoleBadgeProps {
  role: UserRole;
}

export function RoleBadge({ role }: RoleBadgeProps) {
  return <Chip color={roleColorMap[role]} label={role} size='small' sx={{ textTransform: 'capitalize' }} />;
}
