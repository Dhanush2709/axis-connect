'use client';

import { useMemo, useState } from "react";

import BoltIcon from "@mui/icons-material/Bolt";
import BuildIcon from "@mui/icons-material/Build";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import MonetizationOnIcon from "@mui/icons-material/MonetizationOn";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Box,
  Card,
  CardContent,
  Chip,
  Divider,
  FormControl,
  FormControlLabel,
  FormLabel,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  Slider,
  Stack,
  Step,
  StepLabel,
  Stepper,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LoadingButton } from "@mui/lab";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { FormProvider, type FieldPath, useForm, useFormContext, useWatch } from "react-hook-form";

import { createAxisTrpcClient } from "@/lib/trpc/client";
import { formatCurrency } from "@/lib/utils/formatters";
import {
  FullJobSchema,
  MaterialTypeSchema,
  ServiceTypeSchema,
  UrgencyLevelSchema,
} from "../schemas/job.schema";
import type { FullJobValues } from "../types/job.types";
import { SpecFileUploader } from "./SpecFileUploader";

export interface JobPostStepperProps {
  onSuccess?: (jobId: string) => void;
}

const STEPS = ["Job Basics", "Specifications", "Timeline & Budget", "Review & Confirm"] as const;

const defaultValues: FullJobValues = {
  title: "",
  serviceType: "ZINC_PLATING",
  description: "",
  material: "MILD_STEEL",
  quantity: 1,
  surfaceFinish: "",
  specialNotes: "",
  specFileUrl: undefined,
  deadline: new Date().toISOString(),
  urgency: "STANDARD",
  budgetType: "OPEN_TO_QUOTES",
  budgetMin: undefined,
  budgetMax: undefined,
  deliveryCity: "",
  deliveryState: "",
  deliveryMode: "DELIVER_TO_VENDOR",
};

function Step1JobBasics() {
  const {
    register,
    watch,
    formState: { errors },
  } = useFormContext<FullJobValues>();
  const description = watch("description") ?? "";

  return (
    <Stack spacing={2.5}>
      <TextField
        {...register("title")}
        error={Boolean(errors.title)}
        helperText={errors.title?.message ?? 'e.g. "Zinc Plating — 5000 Steel Parts"'}
        label='Job Title'
      />

      <FormControl>
        <FormLabel>Service Type</FormLabel>
        <Select {...register("serviceType")} defaultValue={defaultValues.serviceType}>
          {ServiceTypeSchema.options.map((opt) => (
            <MenuItem key={opt} value={opt}>
              <Stack alignItems='center' direction='row' spacing={1.25}>
                <BuildIcon fontSize='small' />
                <span>{opt.replaceAll("_", " ")}</span>
              </Stack>
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <TextField
        {...register("description")}
        error={Boolean(errors.description)}
        helperText={
          errors.description?.message ?? `${Math.min(description.length, 500)}/500`
        }
        inputProps={{ maxLength: 500 }}
        label='Component Description'
        multiline
        minRows={4}
      />

      <FormControl>
        <FormLabel>Material</FormLabel>
        <Select {...register("material")} defaultValue={defaultValues.material}>
          {MaterialTypeSchema.options.map((opt) => (
            <MenuItem key={opt} value={opt}>
              {opt.replaceAll("_", " ")}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Stack>
  );
}

function Step2Specifications() {
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<FullJobValues>();
  const quantity = watch("quantity");
  const specFileUrl = watch("specFileUrl");

  return (
    <Stack spacing={2.5}>
      <TextField
        {...register("quantity", { valueAsNumber: true })}
        error={Boolean(errors.quantity)}
        InputProps={{
          startAdornment: (
            <InputAdornment position='start'>
              <IconButton
                aria-label='decrease'
                onClick={() => setValue("quantity", Math.max(1, (quantity ?? 1) - 1), { shouldValidate: true })}
                size='small'
              >
                −
              </IconButton>
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position='end'>
              <IconButton
                aria-label='increase'
                onClick={() => setValue("quantity", (quantity ?? 1) + 1, { shouldValidate: true })}
                size='small'
              >
                +
              </IconButton>
            </InputAdornment>
          ),
        }}
        label='Quantity'
        type='number'
      />

      <TextField {...register("surfaceFinish")} error={Boolean(errors.surfaceFinish)} label='Surface Finish Requirements' />
      <TextField {...register("specialNotes")} label='Special Notes' multiline minRows={3} />

      <SpecFileUploader
        value={specFileUrl}
        onUploaded={(url) => setValue("specFileUrl", url, { shouldValidate: true })}
      />
    </Stack>
  );
}

function Step3TimelineBudget() {
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<FullJobValues>();

  const budgetType = watch("budgetType");
  const budgetMin = watch("budgetMin") ?? 0;
  const budgetMax = watch("budgetMax") ?? 0;
  const urgency = watch("urgency");

  const urgencyChip =
    urgency === "CRITICAL" ? (
      <Chip color='error' label='Critical shown to vendors' size='small' />
    ) : urgency === "URGENT" ? (
      <Chip color='warning' label='Urgent shown to vendors' size='small' />
    ) : null;

  return (
    <Stack spacing={2.5}>
      <DatePicker
        label='Deadline'
        onChange={(value) => setValue("deadline", value ? value.toISOString() : new Date().toISOString(), { shouldValidate: true })}
        value={new Date(watch("deadline"))}
      />

      <Stack spacing={1}>
        <Stack alignItems='center' direction='row' justifyContent='space-between'>
          <Typography variant='subtitle2'>Urgency</Typography>
          {urgencyChip}
        </Stack>
        <ToggleButtonGroup
          color='primary'
          exclusive
          onChange={(_e, next) => {
            if (!next) return;
            setValue("urgency", next, { shouldValidate: true });
          }}
          value={urgency}
        >
          {UrgencyLevelSchema.options.map((opt) => (
            <ToggleButton key={opt} value={opt}>
              {opt[0] + opt.slice(1).toLowerCase()}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Stack>

      <FormControl>
        <FormLabel>Budget Type</FormLabel>
        <RadioGroup
          onChange={(e) => setValue("budgetType", e.target.value as FullJobValues["budgetType"], { shouldValidate: true })}
          value={budgetType}
        >
          <FormControlLabel control={<Radio />} label='Fixed Budget' value='FIXED' />
          <FormControlLabel control={<Radio />} label='Open to Quotes' value='OPEN_TO_QUOTES' />
        </RadioGroup>
      </FormControl>

      {budgetType === "FIXED" ? (
        <Stack spacing={2}>
          <Stack direction='row' spacing={2}>
            <TextField
              {...register("budgetMin", { valueAsNumber: true })}
              error={Boolean(errors.budgetMin)}
              label='Min Budget'
              type='number'
            />
            <TextField
              {...register("budgetMax", { valueAsNumber: true })}
              error={Boolean(errors.budgetMax)}
              label='Max Budget'
              type='number'
            />
          </Stack>
          <Slider
            max={500000}
            min={0}
            onChange={(_e, value) => {
              if (!Array.isArray(value)) return;
              setValue("budgetMin", value[0] ?? 0, { shouldValidate: true });
              setValue("budgetMax", value[1] ?? 0, { shouldValidate: true });
            }}
            value={[budgetMin, budgetMax]}
            valueLabelDisplay='auto'
            valueLabelFormat={(v) => formatCurrency(v)}
          />
        </Stack>
      ) : null}

      <Stack direction='row' spacing={2}>
        <TextField {...register("deliveryCity")} error={Boolean(errors.deliveryCity)} label='Delivery City' />
        <TextField {...register("deliveryState")} error={Boolean(errors.deliveryState)} label='Delivery State' />
      </Stack>

      <FormControl>
        <FormLabel>Delivery Mode</FormLabel>
        <Select {...register("deliveryMode")} defaultValue={defaultValues.deliveryMode}>
          <MenuItem value='PICKUP'>
            <Stack alignItems='center' direction='row' spacing={1.25}>
              <LocalShippingIcon fontSize='small' /> <span>Pickup</span>
            </Stack>
          </MenuItem>
          <MenuItem value='DELIVER_TO_VENDOR'>
            <Stack alignItems='center' direction='row' spacing={1.25}>
              <LocalShippingIcon fontSize='small' /> <span>Deliver to Vendor</span>
            </Stack>
          </MenuItem>
          <MenuItem value='DELIVER_TO_CUSTOMER'>
            <Stack alignItems='center' direction='row' spacing={1.25}>
              <LocalShippingIcon fontSize='small' /> <span>Deliver to Customer</span>
            </Stack>
          </MenuItem>
        </Select>
      </FormControl>
    </Stack>
  );
}

function ReviewCard({ values, estimated }: { values: FullJobValues; estimated?: number }) {
  return (
    <Card elevation={0} variant='outlined'>
      <CardContent>
        <Stack spacing={1.5}>
          <Stack direction='row' justifyContent='space-between'>
            <Typography variant='h6'>{values.title || "Untitled job"}</Typography>
            <Chip icon={<BoltIcon />} label={values.urgency.replaceAll("_", " ")} size='small' />
          </Stack>
          <Divider />
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Typography color='text.secondary' variant='caption'>
                Service
              </Typography>
              <Typography>{values.serviceType.replaceAll("_", " ")}</Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography color='text.secondary' variant='caption'>
                Material
              </Typography>
              <Typography>{values.material.replaceAll("_", " ")}</Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography color='text.secondary' variant='caption'>
                Quantity
              </Typography>
              <Typography>{values.quantity}</Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography color='text.secondary' variant='caption'>
                Deadline
              </Typography>
              <Typography>{new Date(values.deadline).toLocaleDateString()}</Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography color='text.secondary' variant='caption'>
                Budget
              </Typography>
              <Typography>
                {values.budgetType === "OPEN_TO_QUOTES"
                  ? "Open to quotes"
                  : `${formatCurrency(values.budgetMin ?? 0)} – ${formatCurrency(values.budgetMax ?? 0)}`}
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Typography color='text.secondary' variant='caption'>
                Delivery
              </Typography>
              <Typography>
                {values.deliveryCity}, {values.deliveryState} · {values.deliveryMode.replaceAll("_", " ")}
              </Typography>
            </Grid>
          </Grid>
          <Divider />
          <Typography color='text.secondary' variant='body2'>
            {estimated != null ? `~${estimated} vendors match (estimate)` : "Fetching vendor match estimate…"}
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );
}

export function JobPostStepper({ onSuccess }: JobPostStepperProps) {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));
  const router = useRouter();
  const trpc = useMemo(() => createAxisTrpcClient(), []);
  const [activeStep, setActiveStep] = useState(0);

  const form = useForm<FullJobValues>({
    resolver: zodResolver(FullJobSchema),
    defaultValues,
    mode: "onChange",
  });

  const values = (useWatch({ control: form.control }) ?? defaultValues) as FullJobValues;

  const estimate = useQuery<{ count: number }>({
    queryKey: ["jobs", "estimate", values.serviceType, values.deliveryCity, values.deliveryState],
    queryFn: () => trpc.jobs.estimateMatches.query({ serviceType: values.serviceType }),
    enabled: activeStep === 3,
  });

  const createJob = useMutation({
    mutationFn: (input: FullJobValues) => trpc.jobs.createJob.mutate(input),
    onSuccess: ({ jobId }) => {
      onSuccess?.(jobId);
      router.push(`/customer/jobs/${jobId}/vendors`);
    },
  });

  const stepFieldGroups: Array<(keyof FullJobValues)[]> = [
    ["title", "serviceType", "description", "material"],
    ["quantity", "surfaceFinish", "specialNotes", "specFileUrl"],
    ["deadline", "urgency", "budgetType", "budgetMin", "budgetMax", "deliveryCity", "deliveryState", "deliveryMode"],
    [],
  ];

  const validateCurrentStep = async () => {
    const fields = stepFieldGroups[activeStep] ?? [];
    if (!fields.length) return true;
    return await form.trigger(fields as FieldPath<FullJobValues>[]);
  };

  const canGoNext = form.formState.isValid || activeStep < 3;

  return (
    <FormProvider {...form}>
      <Stack spacing={3}>
        <Stepper activeStep={activeStep} orientation={isDesktop ? "horizontal" : "vertical"}>
          {STEPS.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        <Box>
          {activeStep === 0 ? <Step1JobBasics /> : null}
          {activeStep === 1 ? <Step2Specifications /> : null}
          {activeStep === 2 ? <Step3TimelineBudget /> : null}
          {activeStep === 3 ? <ReviewCard estimated={estimate.data?.count} values={values} /> : null}
        </Box>

        <Stack direction='row' justifyContent='space-between'>
          <LoadingButton
            disabled={activeStep === 0 || createJob.isPending}
            onClick={() => setActiveStep((s) => Math.max(0, s - 1))}
            variant='text'
          >
            Back
          </LoadingButton>

          <Stack direction='row' spacing={1.5}>
            {activeStep < 3 ? (
              <LoadingButton
                disabled={!canGoNext}
                onClick={async () => {
                  const ok = await validateCurrentStep();
                  if (!ok) return;
                  setActiveStep((s) => Math.min(3, s + 1));
                }}
                variant='contained'
              >
                Continue
              </LoadingButton>
            ) : (
              <LoadingButton
                loading={createJob.isPending}
                onClick={async () => {
                  const ok = await form.trigger();
                  if (!ok) return;
                  createJob.mutate(form.getValues());
                }}
                startIcon={<MonetizationOnIcon />}
                variant='contained'
              >
                Submit Job
              </LoadingButton>
            )}
          </Stack>
        </Stack>
      </Stack>
    </FormProvider>
  );
}
