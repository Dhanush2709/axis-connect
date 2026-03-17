"use client";

import { useMemo, useState } from "react";

import SearchIcon from "@mui/icons-material/Search";
import { Box, InputAdornment, MenuItem, Stack, TextField, Typography } from "@mui/material";
import type { GridColDef } from "@mui/x-data-grid";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { DataTable } from "@components/ui";
import { createAxisTrpcClient } from "@lib/trpc/client";

type JobRow = {
  id: string;
  title: string;
  status: string;
  customerName: string;
  quoteCount: number;
  createdAt: Date;
};

const statuses = ["all", "OPEN", "QUOTED", "CONFIRMED", "IN_PROGRESS", "DISPATCHED", "DELIVERED", "CANCELLED"] as const;

export function JobsTable() {
  const trpc = useMemo(() => createAxisTrpcClient(), []);
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<(typeof statuses)[number]>("all");

  const jobs = useQuery({
    queryKey: ["admin", "jobs", "all", { search, status, page: 1, limit: 20 }],
    queryFn: () =>
      trpc.admin.getAllJobs.query({
        search: search.trim() || undefined,
        status: status === "all" ? undefined : status,
        page: 1,
        limit: 20,
      }),
  });

  const columns = useMemo<GridColDef[]>(
    () => [
      { field: "title", headerName: "Title", flex: 1.2, minWidth: 240 },
      { field: "customerName", headerName: "Customer", flex: 1, minWidth: 180 },
      { field: "quoteCount", headerName: "Quotes", width: 110 },
      { field: "status", headerName: "Status", width: 140 },
      {
        field: "createdAt",
        headerName: "Date",
        width: 150,
        valueFormatter: (value: unknown) => new Date(value as Date).toLocaleDateString("en-IN"),
      },
    ],
    [],
  );

  const rows = (jobs.data?.items ?? []) as JobRow[];

  return (
    <Stack spacing={2}>
      <Typography variant="h3">Jobs & Orders</Typography>
      <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
        <TextField
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search jobs…"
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
          onChange={(event) => setStatus(event.target.value as (typeof statuses)[number])}
          sx={{ width: { xs: "100%", md: 240 } }}
        >
          {statuses.map((value) => (
            <MenuItem key={value} value={value}>
              {value.replaceAll("_", " ")}
            </MenuItem>
          ))}
        </TextField>
      </Stack>

      <Box>
        <DataTable
          columns={columns}
          loading={jobs.isLoading}
          rows={rows}
          emptyMessage="No jobs match the current filters."
          onRowClick={(row) => router.push(`/admin/jobs/${row.id}`)}
        />
      </Box>
    </Stack>
  );
}

