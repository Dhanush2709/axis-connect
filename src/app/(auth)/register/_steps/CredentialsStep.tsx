"use client";

import { LinearProgress, Stack, TextField, Typography } from "@mui/material";
import { useFormContext } from "react-hook-form";

import type { RegisterWizardValues } from "@features/auth/types/auth.types";

function getPasswordStrength(password: string) {
  let score = 0;

  if (password.length >= 8) score += 25;
  if (/[A-Z]/.test(password)) score += 25;
  if (/[0-9]/.test(password)) score += 25;
  if (/[^A-Za-z0-9]/.test(password)) score += 25;

  return score;
}

export function CredentialsStep() {
  const {
    formState: { errors },
    register,
    watch,
  } = useFormContext<RegisterWizardValues>();

  const password = watch("password");
  const strength = getPasswordStrength(password);

  return (
    <Stack spacing={2}>
      <TextField {...register("name")} error={Boolean(errors.name)} fullWidth helperText={errors.name?.message} label="Full name" />
      <TextField {...register("email")} error={Boolean(errors.email)} fullWidth helperText={errors.email?.message} label="Work email" />
      <TextField {...register("password")} error={Boolean(errors.password)} fullWidth helperText={errors.password?.message} label="Password" type="password" />
      <Stack spacing={1}>
        <Typography color="text.secondary" variant="body2">
          Password strength
        </Typography>
        <LinearProgress color={strength < 50 ? "secondary" : "primary"} value={strength} variant="determinate" />
      </Stack>
      <TextField
        {...register("confirmPassword")}
        error={Boolean(errors.confirmPassword)}
        fullWidth
        helperText={errors.confirmPassword?.message}
        label="Confirm password"
        type="password"
      />
    </Stack>
  );
}