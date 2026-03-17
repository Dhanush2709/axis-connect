"use client";

import { useMemo, useState } from "react";

import SearchIcon from "@mui/icons-material/Search";
import { Box, InputAdornment, MenuItem, Stack, TextField, Typography } from "@mui/material";
import type { GridColDef } from "@mui/x-data-grid";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { DataTable } from "@components/ui";
import { createAxisTrpcClient } from "@lib/trpc/client";

import { CustomerDetailDrawer } from "./CustomerDetailDrawer";

type CustomerRow = {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  companyName: string;
  city: string;
  state: string;
  createdAt: Date;
};

export function CustomersTable() {
  const trpc = useMemo(() => createAxisTrpcClient(), []);
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"active" | "suspended" | "all">("all");
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerRow | null>(null);

  const customers = useQuery({
    queryKey: ["admin", "customers", { search, status, page: 1, limit: 20 }],
    queryFn: () => trpc.admin.getCustomers.query({ search: search.trim() || undefined, status, page: 1, limit: 20 }),
  });

  const toggleStatus = useMutation({
    mutationFn: (userId: string) => trpc.admin.toggleUserStatus.mutate({ userId }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin", "customers"] });
    },
  });

  const columns = useMemo<GridColDef<CustomerRow>[]>(
    () => [
      { field: "name", headerName: "Name", flex: 1, minWidth: 160 },
      { field: "email", headerName: "Email", flex: 1.2, minWidth: 220 },
      { field: "companyName", headerName: "Company", flex: 1, minWidth: 180 },
      { field: "city", headerName: "City", width: 140 },
      { field: "state", headerName: "State", width: 140 },
      {
        field: "isActive",
        headerName: "Status",
        width: 120,
        valueGetter: (value) => (value ? "Active" : "Suspended"),
      },
    ],
    [],
  );

  const rows = (customers.data?.items ?? []) as CustomerRow[];

  return (
    <Stack spacing={2}>
      <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
        <TextField
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search customers…"
          size="small"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
          sx={{ flex: 1 }}
        />
        <TextField
          label="Status"
          select
          size="small"
          value={status}
          onChange={(event) => setStatus(event.target.value as "active" | "suspended" | "all")}
          sx={{ width: { xs: "100%", md: 200 } }}
        >
          <MenuItem value="all">All</MenuItem>
          <MenuItem value="active">Active</MenuItem>
          <MenuItem value="suspended">Suspended</MenuItem>
        </TextField>
      </Stack>

      <Box>
        <DataTable
          columns={columns}
          loading={customers.isLoading}
          rows={rows}
          emptyMessage="No customers match your filters."
          onRowClick={(row) => setSelectedCustomer(row)}
        />
      </Box>

      <CustomerDetailDrawer
        open={Boolean(selectedCustomer)}
        onClose={() => setSelectedCustomer(null)}
        customer={selectedCustomer}
        onToggleStatus={async (userId) => {
          const result = await toggleStatus.mutateAsync(userId);
          if (selectedCustomer && selectedCustomer.id === userId) {
            setSelectedCustomer({ ...selectedCustomer, isActive: result.isActive });
          }
          return result;
        }}
      />

      {rows.length ? (
        <Typography color="text.secondary" variant="body2">
          Tip: Click a row to view details.
        </Typography>
      ) : null}
    </Stack>
  );
}

