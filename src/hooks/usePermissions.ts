'use client';

import { useMemo } from 'react';

import { useAuthStore } from '@/store/authStore';
import type { UserRole } from '@/types';

export function usePermissions(allowedRoles: UserRole[] = []) {
  const { role } = useAuthStore();

  return useMemo(() => {
    const hasAccess = allowedRoles.length === 0 || (role !== null && allowedRoles.includes(role));

    return {
      role,
      hasAccess,
      can: (candidateRole: UserRole) => role === candidateRole,
    };
  }, [allowedRoles, role]);
}
