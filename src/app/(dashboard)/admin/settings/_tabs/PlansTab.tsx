/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useMemo, useState } from "react";

import { LoadingButton } from "@mui/lab";
import { Card, CardContent, CardHeader, Grid2, Stack, TextField, Typography } from "@mui/material";
import { useMutation, useQuery } from "@tanstack/react-query";

import { createAxisTrpcClient } from "@lib/trpc/client";
import { formatCurrency } from "@lib/utils/formatters";
import { useToast } from "@hooks/useToast";

export function PlansTab() {
  const trpc = useMemo(() => createAxisTrpcClient(), []);
  const toast = useToast();
  const config = useQuery({ queryKey: ["admin", "platformConfig"], queryFn: () => trpc.admin.getPlatformConfig.query() });
  const cfg = config.data as any;

  const [plans, setPlans] = useState(() => cfg?.planLimits ?? { FREE: { price: 0, jobLimit: 3 }, BASIC: { price: 4999, jobLimit: 25 }, PRO: { price: 14999, jobLimit: 200 } });

  const save = useMutation({
    mutationFn: (payload: any) => trpc.admin.updatePlatformConfig.mutate(payload),
    onSuccess: () => toast.success("Plans saved."),
  });

  const mrrPreview = 0;

  return (
    <Card elevation={0} variant="outlined">
      <CardHeader title="Plans" subheader="Plan pricing and limits" />
      <CardContent>
        <Grid2 container spacing={2}>
          {(["FREE", "BASIC", "PRO"] as const).map((tier) => (
            <Grid2 key={tier} size={{ xs: 12, md: 4 }}>
              <Card elevation={0} variant="outlined">
                <CardHeader title={tier} />
                <CardContent>
                  <Stack spacing={2}>
                    <TextField
                      label="Price (₹/mo)"
                      type="number"
                      value={plans[tier].price}
                      onChange={(e) => setPlans((p: any) => ({ ...p, [tier]: { ...p[tier], price: Number(e.target.value) } }))}
                    />
                    <TextField
                      label="Job limit"
                      type="number"
                      value={plans[tier].jobLimit}
                      onChange={(e) => setPlans((p: any) => ({ ...p, [tier]: { ...p[tier], jobLimit: Number(e.target.value) } }))}
                    />
                    <Typography color="text.secondary" variant="body2">
                      Example MRR contribution: {formatCurrency(plans[tier].price)}
                    </Typography>
                  </Stack>
                </CardContent>
              </Card>
            </Grid2>
          ))}
        </Grid2>

        <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" spacing={2} sx={{ mt: 2 }}>
          <Typography color="text.secondary">MRR preview: {formatCurrency(mrrPreview)}</Typography>
          <LoadingButton
            loading={save.isPending}
            variant="contained"
            onClick={() =>
              save.mutate({
                platformFeePercent: cfg?.platformFeePercent ?? 3,
                maxVendorsPerJob: cfg?.maxVendorsPerJob ?? 10,
                minVendorRatingThreshold: cfg?.minVendorRatingThreshold ?? 3.5,
                planLimits: plans,
              })
            }
          >
            Save plans
          </LoadingButton>
        </Stack>
      </CardContent>
    </Card>
  );
}