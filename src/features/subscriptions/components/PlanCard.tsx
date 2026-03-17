'use client';

import { Button, Card, CardContent, Stack, Typography } from '@mui/material';

import type { PlanDefinition } from '../hooks/useSubscription';

export interface PlanCardProps {
  plan: PlanDefinition;
  isSelected?: boolean;
  onSelect?: (planId: PlanDefinition['id']) => void;
}

export function PlanCard({ plan, isSelected = false, onSelect }: PlanCardProps) {
  return (
    <Card sx={{ borderColor: isSelected ? 'primary.main' : 'divider', borderStyle: 'solid', borderWidth: 1 }}>
      <CardContent>
        <Stack spacing={2}>
          <div>
            <Typography variant='h6'>{plan.name}</Typography>
            <Typography color='text.secondary'>{plan.priceLabel}</Typography>
          </div>
          <Stack spacing={1}>
            {plan.highlights.map((highlight) => (
              <Typography color='text.secondary' key={highlight} variant='body2'>
                {highlight}
              </Typography>
            ))}
          </Stack>
          <Button onClick={() => onSelect?.(plan.id)} variant={isSelected ? 'contained' : 'outlined'}>
            {isSelected ? 'Current plan' : 'Choose plan'}
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}
