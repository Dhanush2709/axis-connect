"use client";

import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import { Alert, Grow, Stack, Typography } from "@mui/material";
import { useFormContext } from "react-hook-form";

import type { RegisterWizardValues } from "@features/auth/types/auth.types";

interface ConfirmStepProps {
  completed?: boolean;
  message?: string | null;
}

export function ConfirmStep({ completed = false, message }: ConfirmStepProps) {
  const { watch } = useFormContext<RegisterWizardValues>();
  const role = watch("role");
  const customerProfile = watch("customerProfile");
  const vendorProfile = watch("vendorProfile");
  const customerSummary = customerProfile
    ? `${customerProfile.companyName}, ${customerProfile.city}, ${customerProfile.state}`
    : "Customer profile details will appear here.";
  const vendorSummary = vendorProfile
    ? `${vendorProfile.businessName}, ${vendorProfile.city}, ${vendorProfile.state}`
    : "Vendor profile details will appear here.";

  if (completed) {
    return (
      <Grow in>
        <Stack alignItems="center" spacing={2} textAlign="center">
          <CheckCircleRoundedIcon color="success" sx={{ fontSize: 72 }} />
          <Typography variant="h3">Registration submitted</Typography>
          <Alert severity={role === "VENDOR" ? "warning" : "success"} sx={{ width: "100%" }}>
            {message ?? (role === "VENDOR" ? "Your vendor account is pending approval." : "Your customer account is ready to use.")}
          </Alert>
        </Stack>
      </Grow>
    );
  }

  return (
    <Stack spacing={2}>
      <Typography variant="h3">Review your details</Typography>
      <Typography color="text.secondary">Role: {role === "CUSTOMER" ? "Manufacturer / Buyer" : "Vendor / Service Provider"}</Typography>
      {role === "CUSTOMER" ? (
        <Typography color="text.secondary">Company: {customerSummary}</Typography>
      ) : (
        <Typography color="text.secondary">Business: {vendorSummary}</Typography>
      )}
      <Alert severity={role === "VENDOR" ? "warning" : "info"}>
        {role === "VENDOR"
          ? "Vendor registrations require approval before sign-in is enabled."
          : "Customer registrations are auto-approved and ready immediately after creation."}
      </Alert>
    </Stack>
  );
}