/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useMemo, useState } from "react";

import { Box, Stack, Tab, Tabs, Typography } from "@mui/material";
import { useQuery } from "@tanstack/react-query";

import { EmptyState } from "@components/ui/EmptyState";
import { PageHeader } from "@components/ui/PageHeader";
import { createAxisTrpcClient } from "@lib/trpc/client";

export default function Page() {
  const trpc = useMemo(() => createAxisTrpcClient(), []);
  const [tab, setTab] = useState<"NEW" | "QUOTED" | "ACTIVE" | "DONE">("NEW");

  const status =
    tab === "NEW"
      ? "OPEN"
      : tab === "QUOTED"
        ? "QUOTED"
        : tab === "ACTIVE"
          ? "IN_PROGRESS"
          : "DELIVERED";

  const jobs = useQuery({
    queryKey: ["vendor", "jobs", tab],
    queryFn: () => trpc.jobs.getJobsByVendor.query({ status, page: 1, limit: 25 } as any),
  });

  return (
    <Stack spacing={3}>
      <PageHeader title="Vendor jobs" subtitle="View open opportunities and awarded work relevant to this vendor." />
      <Tabs onChange={(_e, v) => setTab(v)} value={tab}>
        <Tab label="New Requests" value="NEW" />
        <Tab label="My Quotes" value="QUOTED" />
        <Tab label="Active" value="ACTIVE" />
        <Tab label="Completed" value="DONE" />
      </Tabs>

      {jobs.data?.items?.length ? (
        <Stack spacing={1.25}>
          {jobs.data.items.map((job: any) => (
            <Box key={job.id} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 2, p: 2 }}>
              <Typography variant="subtitle1">{job.title}</Typography>
              <Typography color="text.secondary" variant="body2">
                {job.serviceType} · {job.status} · {new Date(job.createdAt).toLocaleDateString()}
              </Typography>
            </Box>
          ))}
        </Stack>
      ) : (
        <EmptyState title="No jobs yet" description="Jobs matched to your services will show up here." />
      )}
    </Stack>
  );
}