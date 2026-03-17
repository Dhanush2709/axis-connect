'use client';

import { useMemo } from 'react';

import type { MaskedVendorCardData } from '../types/job.types';

export function useJobMatcher(matches: MaskedVendorCardData[] = []) {
  return useMemo(() => {
    const rankedMatches = [...matches].sort((a, b) => b.matchScore - a.matchScore);

    return {
      matches: rankedMatches,
      topMatch: rankedMatches[0] ?? null,
      totalMatches: rankedMatches.length,
    };
  }, [matches]);
}
