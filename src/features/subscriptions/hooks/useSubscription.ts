'use client';

import { useMemo, useState } from 'react';

export type PlanTier = 'basic' | 'pro' | 'enterprise';

export interface PlanDefinition {
  id: PlanTier;
  name: string;
  priceLabel: string;
  highlights: string[];
}

export function useSubscription(plans: PlanDefinition[] = []) {
  const [selectedPlanId, setSelectedPlanId] = useState<PlanTier | null>(plans[0]?.id ?? null);

  return useMemo(
    () => ({
      plans,
      selectedPlanId,
      setSelectedPlanId,
      selectedPlan: plans.find((plan) => plan.id === selectedPlanId) ?? null,
    }),
    [plans, selectedPlanId],
  );
}
