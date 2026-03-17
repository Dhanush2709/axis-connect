'use client';

import { useMemo } from 'react';

import type { VendorProfile } from '../types/vendor.types';

export function useVendorProfile(profile: VendorProfile | null) {
  return useMemo(() => {
    const completeness = profile
      ? [profile.businessName, profile.city, profile.about, profile.services.length ? 'services' : ''].filter(Boolean).length * 25
      : 0;

    return {
      profile,
      completeness,
      isComplete: completeness >= 75,
    };
  }, [profile]);
}
