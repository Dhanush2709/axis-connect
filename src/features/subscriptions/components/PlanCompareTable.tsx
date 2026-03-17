'use client';

import { Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';

import type { PlanDefinition } from '../hooks/useSubscription';

export interface PlanCompareTableProps {
  plans: PlanDefinition[];
}

export function PlanCompareTable({ plans }: PlanCompareTableProps) {
  return (
    <Table>
      <TableHead>
        <TableRow>
          <TableCell>Plan</TableCell>
          <TableCell>Price</TableCell>
          <TableCell>Key value</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {plans.map((plan) => (
          <TableRow key={plan.id}>
            <TableCell>{plan.name}</TableCell>
            <TableCell>{plan.priceLabel}</TableCell>
            <TableCell>{plan.highlights[0] ?? 'Custom configuration'}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
