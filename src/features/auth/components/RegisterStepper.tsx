"use client";

import { useMemo, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import LoadingButton from "@mui/lab/LoadingButton";
import { Alert, Box, Button, Card, CardContent, Stack, Step, StepLabel, Stepper, Typography, useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useRouter } from "next/navigation";
import { FormProvider, useForm, useWatch } from "react-hook-form";

import { AccountTypeStep } from "@/app/(auth)/register/_steps/AccountTypeStep";
import { ConfirmStep } from "@/app/(auth)/register/_steps/ConfirmStep";
import { CredentialsStep } from "@/app/(auth)/register/_steps/CredentialsStep";
import { CustomerDetailsStep } from "@/app/(auth)/register/_steps/CustomerDetailsStep";
import { VendorDetailsStep } from "@/app/(auth)/register/_steps/VendorDetailsStep";
import { createAxisTrpcClient } from "@lib/trpc/client";
import { RegisterPayloadSchema } from "@lib/validations/auth.schema";

import type { RegisterWizardValues } from "../types/auth.types";

const stepLabels = ["Account Type", "Credentials", "Profile Details", "Confirm"];

const defaultValues: RegisterWizardValues = {
  role: "CUSTOMER",
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
  customerProfile: {
    companyName: "",
    industry: "",
    gstNumber: "",
    city: "",
    state: "",
    contactPerson: "",
    phone: "",
  },
  vendorProfile: {
    businessName: "",
    yearEstablished: new Date().getFullYear(),
    city: "",
    state: "",
    services: [],
    certFileUrl: "",
  },
};

export function RegisterStepper() {
  const router = useRouter();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const trpc = useMemo(() => createAxisTrpcClient(), []);
  const [activeStep, setActiveStep] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const form = useForm<RegisterWizardValues>({
    defaultValues,
    mode: "onBlur",
    resolver: zodResolver(RegisterPayloadSchema),
  });

  const selectedRole = useWatch({
    control: form.control,
    name: "role",
  });
  const isLastStep = activeStep === stepLabels.length - 1;

  const currentStepFields = useMemo(() => {
    if (activeStep === 0) return ["role"] as const;
    if (activeStep === 1) return ["name", "email", "password", "confirmPassword"] as const;
    if (selectedRole === "CUSTOMER") {
      return [
        "customerProfile.companyName",
        "customerProfile.industry",
        "customerProfile.gstNumber",
        "customerProfile.city",
        "customerProfile.state",
        "customerProfile.contactPerson",
        "customerProfile.phone",
      ] as const;
    }

    return [
      "vendorProfile.businessName",
      "vendorProfile.yearEstablished",
      "vendorProfile.city",
      "vendorProfile.state",
      "vendorProfile.services",
      "vendorProfile.certFileUrl",
    ] as const;
  }, [activeStep, selectedRole]);

  const goNext = async () => {
    const valid = await form.trigger(currentStepFields as never, { shouldFocus: true });

    if (valid) {
      setActiveStep((current) => current + 1);
    }
  };

  const handleSubmit = form.handleSubmit(async (values) => {
    setSubmitError(null);

    try {
      const result = await trpc.auth.register.mutate({
        ...values,
        customerProfile: values.role === "CUSTOMER" ? values.customerProfile : undefined,
        vendorProfile: values.role === "VENDOR" ? values.vendorProfile : undefined,
      });

      setSubmitMessage(result.message);
      setCompleted(true);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Unable to create your account right now.");
    }
  });

  return (
    <FormProvider {...form}>
      <Card>
        <CardContent sx={{ p: { xs: 3, md: 4 } }}>
          <Stack spacing={3}>
            <Stack spacing={1}>
              <Typography variant="h2">Create your Axis Connect account</Typography>
              <Typography color="text.secondary">
                Register as a buyer or vendor and complete the onboarding flow tailored to your role.
              </Typography>
            </Stack>

            <Stepper activeStep={activeStep} alternativeLabel={!isMobile} orientation={isMobile ? "vertical" : "horizontal"}>
              {stepLabels.map((step) => (
                <Step key={step}>
                  <StepLabel>{step}</StepLabel>
                </Step>
              ))}
            </Stepper>

            {submitError ? <Alert severity="error">{submitError}</Alert> : null}

            <Box>
              {activeStep === 0 ? <AccountTypeStep /> : null}
              {activeStep === 1 ? <CredentialsStep /> : null}
              {activeStep === 2 && selectedRole === "CUSTOMER" ? <CustomerDetailsStep /> : null}
              {activeStep === 2 && selectedRole === "VENDOR" ? <VendorDetailsStep /> : null}
              {activeStep === 3 ? <ConfirmStep completed={completed} message={submitMessage} /> : null}
            </Box>

            <Stack direction="row" justifyContent="space-between" spacing={2}>
              <Button disabled={activeStep === 0 || form.formState.isSubmitting} onClick={() => setActiveStep((current) => current - 1)} variant="text">
                Back
              </Button>
              <Stack direction="row" spacing={1.5}>
                {completed ? (
                  <LoadingButton onClick={() => router.push("/login")} variant="contained">
                    Continue to login
                  </LoadingButton>
                ) : isLastStep ? (
                  <LoadingButton loading={form.formState.isSubmitting} onClick={handleSubmit} variant="contained">
                    Create account
                  </LoadingButton>
                ) : (
                  <Button onClick={goNext}>Continue</Button>
                )}
              </Stack>
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </FormProvider>
  );
}