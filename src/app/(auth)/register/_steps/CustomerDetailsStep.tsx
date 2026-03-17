"use client";

import { Grid2, TextField } from "@mui/material";
import { useFormContext } from "react-hook-form";

import type { RegisterWizardValues } from "@features/auth/types/auth.types";

export function CustomerDetailsStep() {
  const {
    formState: { errors },
    register,
  } = useFormContext<RegisterWizardValues>();

  return (
    <Grid2 container spacing={2}>
      <Grid2 size={{ xs: 12, md: 6 }}>
        <TextField {...register("customerProfile.companyName")} error={Boolean(errors.customerProfile?.companyName)} fullWidth helperText={errors.customerProfile?.companyName?.message} label="Company name" />
      </Grid2>
      <Grid2 size={{ xs: 12, md: 6 }}>
        <TextField {...register("customerProfile.industry")} error={Boolean(errors.customerProfile?.industry)} fullWidth helperText={errors.customerProfile?.industry?.message} label="Industry" />
      </Grid2>
      <Grid2 size={{ xs: 12, md: 6 }}>
        <TextField {...register("customerProfile.gstNumber")} error={Boolean(errors.customerProfile?.gstNumber)} fullWidth helperText={errors.customerProfile?.gstNumber?.message} label="GST number" />
      </Grid2>
      <Grid2 size={{ xs: 12, md: 6 }}>
        <TextField {...register("customerProfile.contactPerson")} error={Boolean(errors.customerProfile?.contactPerson)} fullWidth helperText={errors.customerProfile?.contactPerson?.message} label="Contact person" />
      </Grid2>
      <Grid2 size={{ xs: 12, md: 6 }}>
        <TextField {...register("customerProfile.city")} error={Boolean(errors.customerProfile?.city)} fullWidth helperText={errors.customerProfile?.city?.message} label="City" />
      </Grid2>
      <Grid2 size={{ xs: 12, md: 6 }}>
        <TextField {...register("customerProfile.state")} error={Boolean(errors.customerProfile?.state)} fullWidth helperText={errors.customerProfile?.state?.message} label="State" />
      </Grid2>
      <Grid2 size={{ xs: 12 }}>
        <TextField {...register("customerProfile.phone")} error={Boolean(errors.customerProfile?.phone)} fullWidth helperText={errors.customerProfile?.phone?.message} label="Phone" />
      </Grid2>
    </Grid2>
  );
}