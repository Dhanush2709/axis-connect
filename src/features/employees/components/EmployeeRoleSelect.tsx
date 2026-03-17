'use client';

import { MenuItem, TextField } from '@mui/material';

export type InternalRole = "OPS_MANAGER" | "SALES" | "SUPPORT";

export interface EmployeeRoleSelectProps {
  value: InternalRole;
  onChange: (value: InternalRole) => void;
}

export function EmployeeRoleSelect({ value, onChange }: EmployeeRoleSelectProps) {
  return (
    <TextField
      fullWidth
      label="Internal Role"
      onChange={(event: { target: { value: string } }) => onChange(event.target.value as InternalRole)}
      select
      value={value}
    >
      {(["OPS_MANAGER", "SALES", "SUPPORT"] as const).map((role) => (
        <MenuItem key={role} value={role}>
          {role.replaceAll("_", " ")}
        </MenuItem>
      ))}
    </TextField>
  );
}
