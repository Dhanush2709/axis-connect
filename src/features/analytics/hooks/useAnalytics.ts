"use client";

import { useMemo } from "react";

import { useQuery } from "@tanstack/react-query";

import { createAxisTrpcClient } from "@/lib/trpc/client";

export type DateRangeInput = { from: Date; to: Date };

export type RevenueChartData = { month: string; jobValue: number; platformFee: number };
export type JobVolumeData = { month: string; confirmed: number; inProgress: number; delivered: number; cancelled: number };
export type ServiceDistribution = { serviceType: string; count: number; percentage: number };
export type TopVendor = { businessName: string; completedJobs: number; avgRating: number; totalRevenue: number };
export type CustomerGrowth = { month: string; newCustomers: number; cumulative: number };
export type ResponseTimeData = { week: string; avgHours: number; target: number };

export type DashboardSummary = {
  totalRevenue: number;
  platformFee: number;
  jobsThisMonth: number;
  avgJobValue: number;
  vendorUtilization: number;
  repeatCustomerRate: number;
  trends?: Record<string, { current: number; previous: number }>;
};

export function useAnalytics(dateRange: DateRangeInput) {
  const trpc = useMemo(() => createAxisTrpcClient(), []);

  const revenue = useQuery<RevenueChartData[]>({
    queryKey: ["analytics", "revenue", dateRange],
    queryFn: () => trpc.analytics.getRevenueChart.query(dateRange),
  });

  const jobVolume = useQuery<JobVolumeData[]>({
    queryKey: ["analytics", "jobVolume", dateRange],
    queryFn: () => trpc.analytics.getJobVolumeChart.query(dateRange),
  });

  const serviceDistribution = useQuery<ServiceDistribution[]>({
    queryKey: ["analytics", "services"],
    queryFn: () => trpc.analytics.getServiceDistribution.query(),
  });

  const topVendors = useQuery<TopVendor[]>({
    queryKey: ["analytics", "topVendors"],
    queryFn: () => trpc.analytics.getTopVendors.query(),
  });

  const customerGrowth = useQuery<CustomerGrowth[]>({
    queryKey: ["analytics", "customerGrowth", dateRange],
    queryFn: () => trpc.analytics.getCustomerGrowth.query(dateRange),
  });

  const responseTime = useQuery<ResponseTimeData[]>({
    queryKey: ["analytics", "responseTime", dateRange],
    queryFn: () => trpc.analytics.getVendorResponseTime.query(dateRange),
  });

  const summary = useQuery<DashboardSummary>({
    queryKey: ["analytics", "summary"],
    queryFn: () => trpc.analytics.getDashboardSummary.query(),
  });

  const isLoading =
    revenue.isLoading ||
    jobVolume.isLoading ||
    serviceDistribution.isLoading ||
    topVendors.isLoading ||
    customerGrowth.isLoading ||
    responseTime.isLoading ||
    summary.isLoading;

  return {
    revenue,
    jobVolume,
    serviceDistribution,
    topVendors,
    customerGrowth,
    responseTime,
    summary,
    isLoading,
  };
}
