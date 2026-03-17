"use client";

import { useMemo, useState } from "react";

import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import CloseIcon from "@mui/icons-material/Close";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { Alert, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Link, Stack, TextField, Typography } from "@mui/material";
import type { GridColDef } from "@mui/x-data-grid";

import { DataTable } from "@components/ui";
import { useToast } from "@hooks/useToast";

import type { PendingVendorRow } from "../hooks/useAdminDashboard";

export interface PendingVendorApprovalsTableProps {
  rows: PendingVendorRow[];
  loading?: boolean;
  onApprove: (vendorId: string) => Promise<unknown> | void;
  onReject: (input: { vendorId: string; reason: string }) => Promise<unknown> | void;
}

export function PendingVendorApprovalsTable({ rows, loading = false, onApprove, onReject }: PendingVendorApprovalsTableProps) {
  const toast = useToast();
  const [rejectVendorId, setRejectVendorId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectError, setRejectError] = useState<string | null>(null);

  const columns = useMemo<GridColDef[]>(
    () => [
      { field: "businessName", headerName: "Business Name", flex: 1.2, minWidth: 200 },
      {
        field: "services",
        headerName: "Services",
        flex: 1.2,
        minWidth: 220,
        sortable: false,
        renderCell: (params) => (
          <Stack direction="row" spacing={0.75} flexWrap="wrap">
            {params.row.services.slice(0, 3).map((service: string) => (
              <Chip key={service} label={service.replaceAll("_", " ")} size="small" />
            ))}
            {params.row.services.length > 3 ? <Chip label={`+${params.row.services.length - 3}`} size="small" variant="outlined" /> : null}
          </Stack>
        ),
      },
      { field: "city", headerName: "City", width: 140 },
      {
        field: "registeredAt",
        headerName: "Registered",
        width: 150,
        valueFormatter: (value: unknown) => new Date(value as Date).toLocaleDateString("en-IN"),
      },
      {
        field: "certFileUrl",
        headerName: "Certificate",
        width: 160,
        sortable: false,
        renderCell: (params) => (
          <Link href={params.row.certFileUrl} target="_blank" rel="noreferrer" underline="hover">
            View <OpenInNewIcon fontSize="inherit" />
          </Link>
        ),
      },
      {
        field: "actions",
        headerName: "Actions",
        width: 220,
        sortable: false,
        renderCell: (params) => (
          <Stack direction="row" spacing={1}>
            <Button
              onClick={async () => {
                await onApprove(params.row.id);
                toast.success("Vendor approved and notified.");
              }}
              size="small"
              startIcon={<CheckCircleOutlineIcon />}
            >
              Approve
            </Button>
            <Button
              color="secondary"
              onClick={() => {
                setRejectVendorId(params.row.id);
                setRejectReason("");
                setRejectError(null);
              }}
              size="small"
              startIcon={<CloseIcon />}
              variant="outlined"
            >
              Reject
            </Button>
          </Stack>
        ),
      },
    ],
    [onApprove, toast],
  );

  const handleReject = async () => {
    if (!rejectVendorId) return;
    setRejectError(null);
    try {
      await onReject({ vendorId: rejectVendorId, reason: rejectReason });
      toast.info("Vendor rejected and notified.");
      setRejectVendorId(null);
    } catch (error) {
      setRejectError(error instanceof Error ? error.message : "Unable to reject vendor.");
    }
  };

  return (
    <Stack spacing={2}>
      <Typography variant="h3">Pending Vendor Approvals</Typography>
      <DataTable columns={columns} loading={loading} rows={rows} emptyMessage="No vendors are awaiting approval." />

      <Dialog onClose={() => setRejectVendorId(null)} open={Boolean(rejectVendorId)} maxWidth="sm" fullWidth>
        <DialogTitle>Reject vendor</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Typography color="text.secondary">
              Provide a clear reason. This will be included in the email sent to the vendor.
            </Typography>
            {rejectError ? <Alert severity="error">{rejectError}</Alert> : null}
            <TextField
              label="Rejection reason"
              multiline
              minRows={3}
              value={rejectReason}
              onChange={(event) => setRejectReason(event.target.value)}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRejectVendorId(null)} variant="text">
            Cancel
          </Button>
          <Button disabled={rejectReason.trim().length < 3} onClick={handleReject} color="secondary">
            Reject vendor
          </Button>
        </DialogActions>
      </Dialog>

    </Stack>
  );
}

