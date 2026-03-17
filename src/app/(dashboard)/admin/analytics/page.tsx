"use client";

import { useMemo, useState } from "react";

import DownloadIcon from "@mui/icons-material/Download";
import { Card, CardContent, CardHeader, Grid2, Skeleton, Stack, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { DateRangePicker } from "@mui/x-date-pickers-pro/DateRangePicker";

import {
  CustomerGrowthChart,
  JobVolumeChart,
  RevenueChart,
  ServicePieChart,
  StatSummaryRow,
  TopVendorsChart,
  VendorResponseTimeChart,
  useAnalytics,
} from "@features/analytics";

type Preset = "7d" | "30d" | "90d" | "custom";

function daysAgo(days: number) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
}

export default function AdminAnalyticsPage() {
  const [preset, setPreset] = useState<Preset>("30d");
  const [range, setRange] = useState<[Date | null, Date | null]>([daysAgo(30), new Date()]);

  const dateRange = useMemo(() => {
    const from = range[0] ?? daysAgo(30);
    const to = range[1] ?? new Date();
    return { from, to };
  }, [range]);

  const analytics = useAnalytics(dateRange);

  const exportHref = `/api/analytics/export?from=${encodeURIComponent(dateRange.from.toISOString())}&to=${encodeURIComponent(
    dateRange.to.toISOString(),
  )}`;

  const loading = analytics.isLoading;

  return (
    <Stack spacing={3}>
      <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" spacing={2}>
        <Stack spacing={0.5}>
          <Typography variant="h2">Analytics</Typography>
          <Typography color="text.secondary">Monitor revenue, job volume, customer growth, and vendor performance.</Typography>
        </Stack>

        <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} sx={{ alignItems: { md: "center" } }}>
          <ToggleButtonGroup
            exclusive
            onChange={(_e, v) => {
              if (!v) return;
              setPreset(v);
              if (v === "7d") setRange([daysAgo(7), new Date()]);
              if (v === "30d") setRange([daysAgo(30), new Date()]);
              if (v === "90d") setRange([daysAgo(90), new Date()]);
            }}
            size="small"
            value={preset}
          >
            <ToggleButton value="7d">Last 7d</ToggleButton>
            <ToggleButton value="30d">Last 30d</ToggleButton>
            <ToggleButton value="90d">Last 90d</ToggleButton>
            <ToggleButton value="custom">Custom</ToggleButton>
          </ToggleButtonGroup>

          <DateRangePicker
            calendars={1}
            onChange={(v) => {
              setPreset("custom");
              setRange(v);
            }}
            value={range}
          />

          <ToggleButton component="a" href={exportHref} value="export">
            <DownloadIcon fontSize="small" />
          </ToggleButton>
        </Stack>
      </Stack>

      {analytics.summary.data ? <StatSummaryRow stats={analytics.summary.data} /> : <Skeleton height={160} />}

      <Grid2 container spacing={2}>
        <Grid2 size={{ xs: 12 }}>
          <Card elevation={0} variant="outlined">
            <CardHeader title="Revenue" subheader="Job value vs platform fee" />
            <CardContent>{loading ? <Skeleton height={320} /> : <RevenueChart data={analytics.revenue.data ?? []} />}</CardContent>
          </Card>
        </Grid2>

        <Grid2 size={{ xs: 12, md: 7 }}>
          <Card elevation={0} variant="outlined">
            <CardHeader title="Job volume" subheader="Monthly jobs by status" />
            <CardContent>{loading ? <Skeleton height={320} /> : <JobVolumeChart data={analytics.jobVolume.data ?? []} />}</CardContent>
          </Card>
        </Grid2>
        <Grid2 size={{ xs: 12, md: 5 }}>
          <Card elevation={0} variant="outlined">
            <CardHeader title="Service distribution" subheader="Share of active jobs by service type" />
            <CardContent>{loading ? <Skeleton height={320} /> : <ServicePieChart data={analytics.serviceDistribution.data ?? []} />}</CardContent>
          </Card>
        </Grid2>

        <Grid2 size={{ xs: 12, md: 6 }}>
          <Card elevation={0} variant="outlined">
            <CardHeader title="Top vendors" subheader="Completed jobs and revenue contribution" />
            <CardContent>{loading ? <Skeleton height={320} /> : <TopVendorsChart data={analytics.topVendors.data ?? []} />}</CardContent>
          </Card>
        </Grid2>
        <Grid2 size={{ xs: 12, md: 6 }}>
          <Card elevation={0} variant="outlined">
            <CardHeader title="Customer growth" subheader="New registrations and cumulative growth" />
            <CardContent>{loading ? <Skeleton height={320} /> : <CustomerGrowthChart data={analytics.customerGrowth.data ?? []} />}</CardContent>
          </Card>
        </Grid2>

        <Grid2 size={{ xs: 12 }}>
          <Card elevation={0} variant="outlined">
            <CardHeader title="Vendor response time" subheader="Avg hours from job posted to first quote (target 24h)" />
            <CardContent>{loading ? <Skeleton height={320} /> : <VendorResponseTimeChart data={analytics.responseTime.data ?? []} />}</CardContent>
          </Card>
        </Grid2>
      </Grid2>
    </Stack>
  );
}