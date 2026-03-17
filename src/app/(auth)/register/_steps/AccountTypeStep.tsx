"use client";

import ApartmentIcon from "@mui/icons-material/Apartment";
import EngineeringIcon from "@mui/icons-material/Engineering";
import { Box, Card, CardActionArea, Grid2, Stack, Typography } from "@mui/material";
import { useFormContext } from "react-hook-form";

import type { RegisterWizardValues } from "@features/auth/types/auth.types";

export function AccountTypeStep() {
  const { setValue, watch } = useFormContext<RegisterWizardValues>();
  const selectedRole = watch("role");

  const options = [
    {
      value: "CUSTOMER" as const,
      title: "I'm a Manufacturer / Buyer",
      description: "Post jobs, compare quotes, and manage procurement with vetted vendors.",
      icon: ApartmentIcon,
    },
    {
      value: "VENDOR" as const,
      title: "I'm a Vendor / Service Provider",
      description: "Showcase your services, match with buyer requirements, and submit quotes.",
      icon: EngineeringIcon,
    },
  ];

  return (
    <Grid2 container spacing={2}>
      {options.map((option) => {
        const Icon = option.icon;
        const selected = selectedRole === option.value;

        return (
          <Grid2 key={option.value} size={{ xs: 12, md: 6 }}>
            <Card sx={{ border: selected ? "2px solid" : "1px solid", borderColor: selected ? "primary.main" : "divider" }}>
              <CardActionArea onClick={() => setValue("role", option.value, { shouldDirty: true, shouldValidate: true })} sx={{ height: "100%", p: 3 }}>
                <Stack spacing={2}>
                  <Box
                    sx={{
                      alignItems: "center",
                      backgroundColor: selected ? "primary.main" : "action.hover",
                      borderRadius: 2,
                      color: selected ? "common.white" : "primary.main",
                      display: "flex",
                      height: 48,
                      justifyContent: "center",
                      width: 48,
                    }}
                  >
                    <Icon />
                  </Box>
                  <Typography variant="h3">{option.title}</Typography>
                  <Typography color="text.secondary">{option.description}</Typography>
                </Stack>
              </CardActionArea>
            </Card>
          </Grid2>
        );
      })}
    </Grid2>
  );
}