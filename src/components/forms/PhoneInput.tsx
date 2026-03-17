'use client';

import { TextField } from '@mui/material';

export interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  required?: boolean;
}

export function PhoneInput({ value, onChange, label = 'Phone number', required = false }: PhoneInputProps) {
  return (
    <TextField
      fullWidth
      label={label}
      onChange={(event: { target: { value: string } }) => onChange(event.target.value)}
      placeholder='+1 555 010 1000'
      required={required}
      value={value}
    />
  );
}
