"use client";

import { Checkbox, FormControlLabel, FormGroup, FormHelperText, Grid2, Stack, TextField, Typography } from "@mui/material";
import { Controller, useFormContext } from "react-hook-form";

import { SERVICE_TYPES } from "@/types/api.types";
import type { RegisterWizardValues } from "@features/auth/types/auth.types";

export function VendorDetailsStep() {
  const {
    control,
    formState: { errors },
    register,
  } = useFormContext<RegisterWizardValues>();

  return (
    <Grid2 container spacing={2}>
      <Grid2 size={{ xs: 12, md: 6 }}>
        <TextField {...register("vendorProfile.businessName")} error={Boolean(errors.vendorProfile?.businessName)} fullWidth helperText={errors.vendorProfile?.businessName?.message} label="Business name" />
      </Grid2>
      <Grid2 size={{ xs: 12, md: 6 }}>
        <TextField {...register("vendorProfile.yearEstablished", { valueAsNumber: true })} error={Boolean(errors.vendorProfile?.yearEstablished)} fullWidth helperText={errors.vendorProfile?.yearEstablished?.message} label="Year established" type="number" />
      </Grid2>
      <Grid2 size={{ xs: 12, md: 6 }}>
        <TextField {...register("vendorProfile.city")} error={Boolean(errors.vendorProfile?.city)} fullWidth helperText={errors.vendorProfile?.city?.message} label="City" />
      </Grid2>
      <Grid2 size={{ xs: 12, md: 6 }}>
        <TextField {...register("vendorProfile.state")} error={Boolean(errors.vendorProfile?.state)} fullWidth helperText={errors.vendorProfile?.state?.message} label="State" />
      </Grid2>
      <Grid2 size={{ xs: 12 }}>
        <TextField {...register("vendorProfile.certFileUrl")} error={Boolean(errors.vendorProfile?.certFileUrl)} fullWidth helperText={errors.vendorProfile?.certFileUrl?.message} label="Certificate file URL" />
      </Grid2>
      <Grid2 size={{ xs: 12 }}>
        <Stack spacing={1}>
          <Typography variant="body2">Services</Typography>
          <Controller
            control={control}
            name="vendorProfile.services"
            render={({ field }) => (
              <FormGroup>
                {SERVICE_TYPES.map((service) => {
                  const selectedServices = field.value ?? [];
                  const checked = selectedServices.includes(service);

                  return (
                    <FormControlLabel
                      key={service}
                      control={
                        <Checkbox
                          checked={checked}
                          onChange={(event) => {
                            if (event.target.checked) {
                              field.onChange([...selectedServices, service]);
                              return;
                            }

                            field.onChange(selectedServices.filter((value) => value !== service));
                          }}
                        />
                      }
                      label={service.replaceAll("_", " ")}
                    />
                  );
                })}
              </FormGroup>
            )}
          />
          <FormHelperText error>{errors.vendorProfile?.services?.message}</FormHelperText>
        </Stack>
      </Grid2>
    </Grid2>
  );
}