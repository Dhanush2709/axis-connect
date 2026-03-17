'use client';

import { useMemo } from 'react';

import type { JobTimelineEntry, JobTimelineStage } from "../types/job.types";

const ORDER: JobTimelineStage[] = ["CONFIRMED", "IN_PROGRESS", "DISPATCHED", "DELIVERED"];

export function useJobStatus(entries: JobTimelineEntry[] = []) {
  return useMemo(() => {
    const completedStages = new Set(entries.filter((e) => Boolean(e.completedAt)).map((e) => e.stage));
    const lastCompletedIdx = Math.max(-1, ...ORDER.map((s, idx) => (completedStages.has(s) ? idx : -1)));
    const currentStage = ORDER[lastCompletedIdx + 1] ?? ORDER[ORDER.length - 1];

    return {
      currentStage,
      completedCount: completedStages.size,
      progress: ORDER.length ? Math.round((completedStages.size / ORDER.length) * 100) : 0,
    };
  }, [entries]);
}
