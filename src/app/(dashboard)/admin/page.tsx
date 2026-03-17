"use client";

import { Grid2, Stack, Typography } from "@mui/material";

import { StatSummaryRow } from "@features/analytics";
import { ActivityLogTimeline, PendingVendorApprovalsTable, RecentJobsFeed } from "@features/admin";

import { useAdminDashboard } from "./hooks/useAdminDashboard";

export default function AdminDashboardPage() {
  const { stats, pendingVendors, recentJobs, auditLogs, approveVendor, rejectVendor } = useAdminDashboard();

  const summaryStats = {
    totalRevenue: stats.data?.monthRevenue ?? 0,
    platformFee: Math.round((stats.data?.monthRevenue ?? 0) * 0.03),
    jobsThisMonth: stats.data?.activeJobs ?? 0,
    avgJobValue: stats.data?.activeJobs ? Math.round((stats.data?.monthRevenue ?? 0) / stats.data.activeJobs) : 0,
    vendorUtilization: 0,
    repeatCustomerRate: 0,
    trends: {
      totalRevenue: { current: stats.data?.monthRevenue ?? 0, previous: (stats.data?.monthRevenue ?? 0) / (1 + (stats.data?.trends.monthRevenue ?? 0) / 100) },
      platformFee: { current: Math.round((stats.data?.monthRevenue ?? 0) * 0.03), previous: 0 },
      jobsThisMonth: { current: stats.data?.activeJobs ?? 0, previous: (stats.data?.activeJobs ?? 0) / (1 + (stats.data?.trends.activeJobs ?? 0) / 100) },
      avgJobValue: { current: 0, previous: 0 },
      vendorUtilization: { current: 0, previous: 0 },
      repeatCustomerRate: { current: 0, previous: 0 },
    },
  } as const;

  return (
    <Stack spacing={4}>
      <StatSummaryRow stats={summaryStats} />

      <PendingVendorApprovalsTable
        loading={pendingVendors.isLoading}
        rows={pendingVendors.data?.items ?? []}
        onApprove={async (vendorId) => approveVendor.mutateAsync(vendorId)}
        onReject={async (input) => rejectVendor.mutateAsync(input)}
      />

      <Stack spacing={2}>
        <Typography variant="h3">Recent Jobs Feed</Typography>
        <RecentJobsFeed loading={recentJobs.isLoading} rows={recentJobs.data ?? []} />
      </Stack>

      <Grid2 container spacing={2}>
        <Grid2 size={{ xs: 12, lg: 6 }}>
          <Stack spacing={2}>
            <Typography variant="h3">Activity Log</Typography>
            <ActivityLogTimeline loading={auditLogs.isLoading} rows={auditLogs.data?.items ?? []} />
          </Stack>
        </Grid2>
      </Grid2>
    </Stack>
  );
}