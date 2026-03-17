/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useMemo, useState } from "react";

import { LoadingButton } from "@mui/lab";
import { Card, CardContent, CardHeader, Rating, Slider, Stack, TextField } from "@mui/material";
import { useMutation, useQuery } from "@tanstack/react-query";

import { createAxisTrpcClient } from "@lib/trpc/client";
import { useToast } from "@hooks/useToast";

export function GeneralTab() {
  const trpc = useMemo(() => createAxisTrpcClient(), []);
  const toast = useToast();

  const config = useQuery({
    queryKey: ["admin", "platformConfig"],
    queryFn: () => trpc.admin.getPlatformConfig.query(),
  });

  const [platformName, setPlatformName] = useState("Axis Connect");
  const [contactEmail, setContactEmail] = useState("support@axis-connect.local");

  const [fee, setFee] = useState(3);
  const [maxVendors, setMaxVendors] = useState(10);
  const [minRating, setMinRating] = useState(3.5);

  const save = useMutation({
    mutationFn: (payload: any) => trpc.admin.updatePlatformConfig.mutate(payload),
    onSuccess: () => toast.success("Settings saved."),
  });

  const cfg = config.data as any;
  const planLimits = cfg?.planLimits ?? { FREE: { price: 0, jobLimit: 3 }, BASIC: { price: 4999, jobLimit: 25 }, PRO: { price: 14999, jobLimit: 200 } };

  return (
    <Card elevation={0} variant="outlined">
      <CardHeader title="General" subheader="Branding and operational defaults" />
      <CardContent>
        <Stack spacing={2.5}>
          <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
            <TextField label="Platform name" fullWidth value={platformName} onChange={(e) => setPlatformName(e.target.value)} />
            <TextField label="Contact email" fullWidth value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
          </Stack>

          <Stack spacing={1}>
            <Slider value={fee} min={0} max={20} step={0.5} onChange={(_e, v) => setFee(v as number)} valueLabelDisplay="auto" />
          </Stack>

          <Stack spacing={1}>
            <Slider value={maxVendors} min={5} max={20} step={1} onChange={(_e, v) => setMaxVendors(v as number)} valueLabelDisplay="auto" />
          </Stack>

          <Stack direction="row" spacing={2} alignItems="center">
            <Rating value={minRating} precision={0.5} onChange={(_e, v) => setMinRating(v ?? 0)} />
          </Stack>

          <LoadingButton
            loading={save.isPending}
            variant="contained"
            onClick={() =>
              save.mutate({
                platformFeePercent: fee,
                maxVendorsPerJob: maxVendors,
                minVendorRatingThreshold: minRating,
                planLimits,
              })
            }
          >
            Save
          </LoadingButton>
        </Stack>
      </CardContent>
    </Card>
  );
}