"use client";

import { useMemo } from "react";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { createAxisTrpcClient } from "@lib/trpc/client";

export type AdminDashboardStats = {
  activeJobs: number;
  monthRevenue: number;
  pendingVendors: number;
  newCustomers: number;
  trends: {
    activeJobs: number;
    monthRevenue: number;
    pendingVendors: number;
    newCustomers: number;
  };
};

export type PendingVendorRow = {
  id: string;
  userId: string;
  businessName: string;
  services: string[];
  city: string;
  state: string;
  registeredAt: Date;
  certFileUrl: string;
  approvalStatus: string;
  isVerified: boolean;
  userEmail: string;
};

export type RecentJobRow = {
  id: string;
  title: string;
  customerName: string;
  service: string;
  matchedVendors: number;
  status: string;
  createdAt: Date;
};

export type AuditLogRow = {
  id: string;
  action: string;
  entity: string;
  entityId?: string | null;
  actorName: string;
  createdAt: Date;
};

export function useAdminDashboard() {
  const trpc = useMemo(() => createAxisTrpcClient(), []);
  const queryClient = useQueryClient();

  const stats = useQuery<AdminDashboardStats>({
    queryKey: ["admin", "dashboard", "stats"],
    queryFn: () => trpc.admin.getDashboardStats.query(),
  });

  const pendingVendors = useQuery<{ items: PendingVendorRow[]; page: number; limit: number; total: number }>({
    queryKey: ["admin", "vendors", "pending", { page: 1, limit: 20 }],
    queryFn: () => trpc.admin.getPendingVendors.query({ page: 1, limit: 20 }),
  });

  const recentJobs = useQuery<RecentJobRow[]>({
    queryKey: ["admin", "jobs", "recent"],
    queryFn: () => trpc.admin.getRecentJobs.query(),
  });

  const auditLogs = useQuery<{ items: AuditLogRow[]; page: number; limit: number; total: number }>({
    queryKey: ["admin", "auditLogs", { page: 1, limit: 10 }],
    queryFn: () => trpc.admin.getAuditLogs.query({ page: 1, limit: 10 }),
  });

  const approveVendor = useMutation({
    mutationFn: (vendorId: string) => trpc.admin.approveVendor.mutate({ vendorId }),
    onMutate: async (vendorId) => {
      await queryClient.cancelQueries({ queryKey: ["admin", "vendors", "pending"] });
      const key = ["admin", "vendors", "pending", { page: 1, limit: 20 }] as const;
      const previous = queryClient.getQueryData<{ items: PendingVendorRow[]; page: number; limit: number; total: number }>(key);
      queryClient.setQueryData<{ items: PendingVendorRow[]; page: number; limit: number; total: number }>(key, (current) => {
        if (!current) return current;
        return { ...current, items: current.items.filter((row: PendingVendorRow) => row.id !== vendorId) };
      });
      return { previous };
    },
    onError: (_error, _vendorId, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["admin", "vendors", "pending", { page: 1, limit: 20 }], context.previous);
      }
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin", "dashboard", "stats"] }),
        queryClient.invalidateQueries({ queryKey: ["admin", "auditLogs"] }),
      ]);
    },
  });

  const rejectVendor = useMutation({
    mutationFn: (input: { vendorId: string; reason: string }) => trpc.admin.rejectVendor.mutate(input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin", "vendors", "pending"] }),
        queryClient.invalidateQueries({ queryKey: ["admin", "dashboard", "stats"] }),
        queryClient.invalidateQueries({ queryKey: ["admin", "auditLogs"] }),
      ]);
    },
  });

  return {
    stats,
    pendingVendors,
    recentJobs,
    auditLogs,
    approveVendor,
    rejectVendor,
  };
}

