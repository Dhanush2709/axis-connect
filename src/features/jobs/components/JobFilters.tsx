'use client';

import { MenuItem, Stack, TextField } from '@mui/material';

import type { JobFilterValues, JobListStatusFilter } from "../types/job.types";

export interface JobFiltersProps {
  value: JobFilterValues;
  onChange: (value: JobFilterValues) => void;
}

export function JobFilters({ value, onChange }: JobFiltersProps) {
  const statusOptions: Array<{ label: string; value: JobListStatusFilter }> = [
    { label: "All", value: "all" },
    { label: "Open", value: "OPEN" },
    { label: "Quoted", value: "QUOTED" },
    { label: "Confirmed", value: "CONFIRMED" },
    { label: "In progress", value: "IN_PROGRESS" },
    { label: "Dispatched", value: "DISPATCHED" },
    { label: "Delivered", value: "DELIVERED" },
    { label: "Cancelled", value: "CANCELLED" },
  ];

  return (
    <Stack direction={{ md: 'row', xs: 'column' }} spacing={2}>
      <TextField
        fullWidth
        label='Search jobs'
        onChange={(event: { target: { value: string } }) => onChange({ ...value, query: event.target.value })}
        value={value.query}
      />
      <TextField
        fullWidth
        label='Status'
        onChange={(event: { target: { value: string } }) => onChange({ ...value, status: event.target.value as JobListStatusFilter })}
        select
        value={value.status}
      >
        {statusOptions.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </TextField>
    </Stack>
  );
}
