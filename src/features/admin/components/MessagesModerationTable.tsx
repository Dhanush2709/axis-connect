"use client";

import { useMemo, useState } from "react";

import FlagIcon from "@mui/icons-material/Flag";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography } from "@mui/material";
import type { GridColDef } from "@mui/x-data-grid";
import { useMutation, useQuery } from "@tanstack/react-query";

import { DataTable } from "@components/ui";
import { createAxisTrpcClient } from "@lib/trpc/client";

type Row = {
  id: string;
  jobId: string;
  jobTitle: string;
  customerName: string;
  vendorCount: number;
  totalMessages: number;
  filteredCount: number;
  lastActivityAt: Date;
};

export function MessagesModerationTable() {
  const trpc = useMemo(() => createAxisTrpcClient(), []);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [flagOpen, setFlagOpen] = useState(false);
  const [flagReason, setFlagReason] = useState("");

  const conversations = useQuery<Row[]>({
    queryKey: ["admin", "messages", "conversations"],
    queryFn: async () => {
      const data = await trpc.messages.getAllConversations.query();
      return data.map((row) => ({ ...row, id: row.jobId }));
    },
  });

  const flag = useMutation({
    mutationFn: (input: { jobId: string; reason: string }) => trpc.messages.flagConversation.mutate(input),
    onSuccess: () => {
      setFlagOpen(false);
      setFlagReason("");
    },
  });

  const columns = useMemo<GridColDef<Row>[]>(
    () => [
      { field: "jobTitle", headerName: "Job Title", flex: 1.4, minWidth: 240 },
      { field: "customerName", headerName: "Customer", flex: 1, minWidth: 180 },
      { field: "vendorCount", headerName: "Vendors", width: 110 },
      { field: "totalMessages", headerName: "Total Messages", width: 140 },
      {
        field: "filteredCount",
        headerName: "Filtered Count",
        width: 140,
      },
      {
        field: "lastActivityAt",
        headerName: "Last Activity",
        width: 160,
        valueFormatter: (value: unknown) => new Date(value as Date).toLocaleDateString("en-IN"),
      },
      {
        field: "__actions",
        headerName: "Actions",
        width: 220,
        sortable: false,
        renderCell: (params) => (
          <Stack direction="row" spacing={1}>
            <Button
              size="small"
              startIcon={<VisibilityIcon />}
              variant="outlined"
              onClick={() => setSelectedJobId(params.row.jobId)}
            >
              View Thread
            </Button>
            <Button
              size="small"
              color="warning"
              startIcon={<FlagIcon />}
              variant="contained"
              onClick={() => {
                setSelectedJobId(params.row.jobId);
                setFlagOpen(true);
              }}
            >
              Flag
            </Button>
          </Stack>
        ),
      },
    ],
    [],
  );

  const rows: Row[] = conversations.data ?? [];

  const thread = useQuery({
    queryKey: ["admin", "messages", "thread", selectedJobId],
    queryFn: () => trpc.messages.getJobMessagesAdmin.query({ jobId: selectedJobId as string, cursor: null }),
    enabled: Boolean(selectedJobId),
  });

  return (
    <Stack spacing={2}>
      <Typography variant="h3">Message Monitoring</Typography>
      <Box>
        <DataTable
          columns={columns}
          loading={conversations.isLoading}
          rows={rows}
          emptyMessage="No conversations yet."
        />
      </Box>

      <Dialog open={Boolean(selectedJobId) && !flagOpen} onClose={() => setSelectedJobId(null)} maxWidth="md" fullWidth>
        <DialogTitle>Thread (read-only)</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={1.25}>
            {(thread.data?.items ?? []).map((m) => (
              <Box key={m.id} sx={{ p: 1.25, border: "1px solid", borderColor: "divider", borderRadius: 2, bgcolor: m.isFiltered ? "warning.50" : "transparent" }}>
                <Typography variant="subtitle2">
                  {m.sender?.name ?? m.senderId} → {m.receiver?.name ?? m.receiverId}
                </Typography>
                <Typography sx={{ fontStyle: m.isFiltered ? "italic" : "normal" }}>{m.content}</Typography>
                <Typography color="text.secondary" variant="caption">
                  {new Date(m.createdAt).toLocaleString("en-IN")}
                </Typography>
              </Box>
            ))}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelectedJobId(null)}>Close</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={flagOpen} onClose={() => setFlagOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Flag conversation</DialogTitle>
        <DialogContent dividers>
          <TextField
            label="Reason"
            multiline
            minRows={3}
            fullWidth
            value={flagReason}
            onChange={(e) => setFlagReason(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setFlagOpen(false)}>Cancel</Button>
          <Button
            color="warning"
            disabled={!selectedJobId || flagReason.trim().length < 3}
            onClick={() => flag.mutate({ jobId: selectedJobId as string, reason: flagReason.trim() })}
            variant="contained"
          >
            Flag Conversation
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}

