"use client";

import { useMemo } from "react";

import { Grid, Stack } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";

import { PageHeader } from "@components/ui/PageHeader";
import { createAxisTrpcClient } from "@lib/trpc/client";
import { VendorMatchCard } from "@features/jobs";

export default function CustomerJobVendorsPage() {
  const params = useParams<{ jobId: string }>();
  const jobId = params.jobId;
  const trpc = useMemo(() => createAxisTrpcClient(), []);

  const matches = useQuery({
    queryKey: ["jobs", jobId, "matches"],
    queryFn: () => trpc.jobs.getMatchedVendors.query({ jobId }),
  });

  return (
    <Stack spacing={3}>
      <PageHeader title="Matched vendors" subtitle="Masked vendor results for customer-side review." />
      <Grid container spacing={2}>
        {(matches.data ?? []).map((vendor) => (
          <Grid item key={vendor.vendorId} xs={12} md={6} lg={4}>
            <VendorMatchCard vendor={vendor} />
          </Grid>
        ))}
      </Grid>
    </Stack>
  );
}