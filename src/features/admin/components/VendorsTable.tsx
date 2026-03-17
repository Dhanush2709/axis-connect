"use client";

import { useMemo, useState } from "react";

import SearchIcon from "@mui/icons-material/Search";
import { Box, InputAdornment, Stack, Tab, Tabs, TextField, Typography } from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { PendingVendorApprovalsTable } from "@features/admin/components/PendingVendorApprovalsTable";
import { DataTable } from "@components/ui";
import { createAxisTrpcClient } from "@lib/trpc/client";
import type { GridColDef } from "@mui/x-data-grid";

type VendorTab = "all" | "pending" | "verified" | "suspended";

type VendorRow = {
  id: string;
  userId: string;
  businessName: string;
  services: string[];
  city: string;
  state: string;
  approvalStatus: string;
  isVerified: boolean;
  userEmail: string;
  userIsActive: boolean;
  createdAt: Date;
};

export function VendorsTable({ defaultTab = "all" }: { defaultTab?: VendorTab }) {
  const trpc = useMemo(() => createAxisTrpcClient(), []);
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<VendorTab>(defaultTab);
  const [search, setSearch] = useState("");

  const vendors = useQuery<{ items: VendorRow[]; page: number; limit: number; total: number }>({
    queryKey: ["admin", "vendors", { tab, search, page: 1, limit: 20 }],
    queryFn: () => trpc.admin.getVendors.query({ tab, search: search.trim() || undefined, page: 1, limit: 20 }),
    enabled: tab !== "pending",
  });

  const pending = useQuery({
    queryKey: ["admin", "vendors", "pending", { page: 1, limit: 20 }],
    queryFn: () => trpc.admin.getPendingVendors.query({ page: 1, limit: 20 }),
    enabled: tab === "pending",
  });

  const approveVendor = useMutation({
    mutationFn: (vendorId: string) => trpc.admin.approveVendor.mutate({ vendorId }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin", "vendors"] }),
        queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] }),
      ]);
    },
  });

  const rejectVendor = useMutation({
    mutationFn: (input: { vendorId: string; reason: string }) => trpc.admin.rejectVendor.mutate(input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["admin", "vendors"] }),
        queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] }),
      ]);
    },
  });

  if (tab === "pending") {
    return (
      <PendingVendorApprovalsTable
        rows={pending.data?.items ?? []}
        loading={pending.isLoading}
        onApprove={(vendorId) => approveVendor.mutateAsync(vendorId)}
        onReject={(input) => rejectVendor.mutateAsync(input)}
      />
    );
  }

  const rows = vendors.data?.items ?? [];
  const columns: GridColDef<VendorRow>[] = [
    { field: "businessName", headerName: "Business", flex: 1, minWidth: 200 },
    { field: "city", headerName: "City", width: 140 },
    { field: "state", headerName: "State", width: 140 },
    { field: "approvalStatus", headerName: "Approval", width: 140 },
    {
      field: "isVerified",
      headerName: "Verified",
      width: 120,
      valueGetter: (value) => (value ? "Yes" : "No"),
    },
  ];

  return (
    <Stack spacing={2}>
      <Typography variant="h3">Vendors</Typography>
      <Tabs value={tab} onChange={(_event, value) => setTab(value)}>
        <Tab label="All" value="all" />
        <Tab label="Pending" value="pending" />
        <Tab label="Verified" value="verified" />
        <Tab label="Suspended" value="suspended" />
      </Tabs>
      <TextField
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Search vendors…"
        size="small"
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon fontSize="small" />
            </InputAdornment>
          ),
        }}
      />
      <Box>
        <DataTable
          columns={columns}
          loading={vendors.isLoading}
          rows={rows}
          emptyMessage="No vendors match the current filters."
        />
      </Box>
    </Stack>
  );
}

