"use client";

import { useMemo, useState } from "react";

import CloseIcon from "@mui/icons-material/Close";
import { Button, Divider, Drawer, IconButton, Stack, Switch, Typography } from "@mui/material";

export interface CustomerDetailDrawerProps {
  open: boolean;
  onClose: () => void;
  customer: {
    id: string;
    name: string;
    email: string;
    isActive: boolean;
    companyName: string;
    city: string;
    state: string;
    createdAt: Date;
  } | null;
  onToggleStatus?: (userId: string) => Promise<{ isActive: boolean }> | void;
}

export function CustomerDetailDrawer({ open, onClose, customer, onToggleStatus }: CustomerDetailDrawerProps) {
  const [saving, setSaving] = useState(false);
  const createdAt = useMemo(() => (customer ? new Date(customer.createdAt).toLocaleString("en-IN") : ""), [customer]);

  const handleToggle = async () => {
    if (!customer || !onToggleStatus) return;
    setSaving(true);
    try {
      await onToggleStatus(customer.id);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Drawer anchor="right" open={open} onClose={onClose} PaperProps={{ sx: { width: { xs: "100%", md: 420 } } }}>
      <Stack spacing={2} sx={{ p: 3 }}>
        <Stack alignItems="center" direction="row" justifyContent="space-between">
          <Typography variant="h3">Customer</Typography>
          <IconButton onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </Stack>
        <Divider />
        {customer ? (
          <Stack spacing={1.25}>
            <Typography fontWeight={700}>{customer.name}</Typography>
            <Typography color="text.secondary">{customer.email}</Typography>
            <Typography color="text.secondary">
              {customer.companyName} · {customer.city}, {customer.state}
            </Typography>
            <Typography color="text.secondary">Created: {createdAt}</Typography>

            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mt: 1 }}>
              <Typography fontWeight={600}>Suspended</Typography>
              <Switch checked={!customer.isActive} onChange={handleToggle} disabled={saving} />
            </Stack>
            <Button onClick={handleToggle} disabled={!onToggleStatus || saving} variant="outlined">
              {customer.isActive ? "Suspend customer" : "Reactivate customer"}
            </Button>
          </Stack>
        ) : (
          <Typography color="text.secondary">Select a customer row to view details.</Typography>
        )}
      </Stack>
    </Drawer>
  );
}

