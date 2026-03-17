"use client";

import { useRouter } from "next/navigation";

import { Chip, Table, TableBody, TableCell, TableHead, TableRow, Typography } from "@mui/material";

import type { RecentJobRow } from "../hooks/useAdminDashboard";

export interface RecentJobsFeedProps {
  rows: RecentJobRow[];
  loading?: boolean;
}

const statusColor: Record<string, "default" | "primary" | "secondary" | "success" | "warning"> = {
  draft: "default",
  open: "primary",
  quoted: "secondary",
  awarded: "success",
  in_progress: "warning",
  completed: "success",
  cancelled: "default",
};

export function RecentJobsFeed({ rows, loading = false }: RecentJobsFeedProps) {
  const router = useRouter();
  if (loading) {
    return <Typography color="text.secondary">Loading recent jobs…</Typography>;
  }

  return (
    <Table>
      <TableHead>
        <TableRow>
          <TableCell>Title</TableCell>
          <TableCell>Customer</TableCell>
          <TableCell>Service</TableCell>
          <TableCell>Matched Vendors</TableCell>
          <TableCell>Status</TableCell>
          <TableCell>Date</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map((row) => (
          <TableRow
            key={row.id}
            hover
            sx={{ cursor: "pointer" }}
            onClick={() => router.push(`/admin/jobs/${row.id}`)}
          >
            <TableCell>{row.title}</TableCell>
            <TableCell>{row.customerName}</TableCell>
            <TableCell>
              <Chip label={row.service.replaceAll("_", " ")} size="small" />
            </TableCell>
            <TableCell>{row.matchedVendors}</TableCell>
            <TableCell>
              <Chip color={statusColor[row.status] ?? "default"} label={row.status.replaceAll("_", " ")} size="small" sx={{ textTransform: "capitalize" }} />
            </TableCell>
            <TableCell>{new Date(row.createdAt).toLocaleDateString("en-IN")}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

