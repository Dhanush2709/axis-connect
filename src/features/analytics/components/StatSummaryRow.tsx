"use client";

import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import { Card, CardContent, Grid2, Stack, Typography } from "@mui/material";
import { SparkLineChart } from "@mui/x-charts/SparkLineChart";

import type { DashboardSummary } from "../hooks/useAnalytics";
import { formatRupees, getTrendArrow } from "../utils/chartFormatters";

export interface StatSummaryRowProps {
  stats: DashboardSummary;
}

function StatCard({
  label,
  value,
  trend,
  sparkline,
}: {
  label: string;
  value: string;
  trend: { current: number; previous: number };
  sparkline: number[];
}) {
  const arrow = getTrendArrow(trend.current, trend.previous);

  return (
    <Card elevation={0} variant="outlined">
      <CardContent>
        <Stack spacing={1}>
          <Stack alignItems="center" direction="row" justifyContent="space-between">
            <Typography color="text.secondary" variant="body2">
              {label}
            </Typography>
            <SparkLineChart data={sparkline} height={26} sx={{ color: "primary.main", width: 84 }} />
          </Stack>
          <Typography variant="h4">{value}</Typography>
          <Stack alignItems="center" direction="row" spacing={0.75}>
            {arrow.direction === "up" ? <ArrowUpwardIcon sx={{ color: arrow.color }} fontSize="small" /> : null}
            {arrow.direction === "down" ? <ArrowDownwardIcon sx={{ color: arrow.color }} fontSize="small" /> : null}
            <Typography sx={{ color: arrow.color }} variant="caption">
              {arrow.pct}% vs prev
            </Typography>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}

export function StatSummaryRow({ stats }: StatSummaryRowProps) {
  const trends = stats.trends ?? {};

  const cards = [
    {
      label: "Total Revenue",
      value: formatRupees(stats.totalRevenue),
      trend: trends.totalRevenue ?? { current: stats.totalRevenue, previous: stats.totalRevenue },
    },
    {
      label: "Platform Fee Collected",
      value: formatRupees(stats.platformFee),
      trend: trends.platformFee ?? { current: stats.platformFee, previous: stats.platformFee },
    },
    {
      label: "Jobs This Month",
      value: String(stats.jobsThisMonth),
      trend: trends.jobsThisMonth ?? { current: stats.jobsThisMonth, previous: stats.jobsThisMonth },
    },
    {
      label: "Avg Job Value",
      value: formatRupees(stats.avgJobValue),
      trend: trends.avgJobValue ?? { current: stats.avgJobValue, previous: stats.avgJobValue },
    },
    {
      label: "Vendor Utilization %",
      value: `${Math.round(stats.vendorUtilization)}%`,
      trend: trends.vendorUtilization ?? { current: stats.vendorUtilization, previous: stats.vendorUtilization },
    },
    {
      label: "Repeat Customers %",
      value: `${Math.round(stats.repeatCustomerRate)}%`,
      trend: trends.repeatCustomerRate ?? { current: stats.repeatCustomerRate, previous: stats.repeatCustomerRate },
    },
  ];

  return (
    <Grid2 container spacing={2}>
      {cards.map((c) => (
        <Grid2 key={c.label} size={{ xs: 12, sm: 6, md: 4 }}>
          <StatCard label={c.label} value={c.value} trend={c.trend} sparkline={[2, 3, 2, 4, 5, 4, 6]} />
        </Grid2>
      ))}
    </Grid2>
  );
}
