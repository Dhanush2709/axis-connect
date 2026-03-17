'use client';

import { Stack, TextField } from '@mui/material';

export interface AddressValues {
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
}

export interface AddressFieldsProps {
  value: AddressValues;
  onChange: (value: AddressValues) => void;
}

export function AddressFields({ value, onChange }: AddressFieldsProps) {
  const updateField = (field: keyof AddressValues, nextValue: string) => {
    onChange({ ...value, [field]: nextValue });
  };

  return (
    <Stack spacing={2}>
      <TextField fullWidth label='Address line 1' onChange={(event: { target: { value: string } }) => updateField('line1', event.target.value)} value={value.line1} />
      <TextField fullWidth label='Address line 2' onChange={(event: { target: { value: string } }) => updateField('line2', event.target.value)} value={value.line2} />
      <Stack direction={{ md: 'row', xs: 'column' }} spacing={2}>
        <TextField fullWidth label='City' onChange={(event: { target: { value: string } }) => updateField('city', event.target.value)} value={value.city} />
        <TextField fullWidth label='State / Province' onChange={(event: { target: { value: string } }) => updateField('state', event.target.value)} value={value.state} />
        <TextField fullWidth label='Postal code' onChange={(event: { target: { value: string } }) => updateField('postalCode', event.target.value)} value={value.postalCode} />
      </Stack>
    </Stack>
  );
}
