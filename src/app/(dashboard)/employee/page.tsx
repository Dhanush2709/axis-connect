"use client";

import { useMemo, useState } from "react";

import { DndContext, DragEndEvent } from "@dnd-kit/core";
import { Box, Chip, Grid2, MenuItem, Stack, TextField, Typography } from "@mui/material";
import type { GridColDef } from "@mui/x-data-grid";
import { useMutation } from "@tanstack/react-query";

import { DataTable } from "@components/ui";
import { PageHeader } from "@components/ui/PageHeader";
import { createAxisTrpcClient } from "@lib/trpc/client";
import { JobStatusTimeline } from "@features/jobs";
import { useEmployeeDashboard } from "@features/employees";
import { useToast } from "@hooks/useToast";

export default function EmployeeDashboardPage() {
  const trpc = useMemo(() => createAxisTrpcClient(), []);
  const toast = useToast();
  const { internalRole, dashboard } = useEmployeeDashboard();

  type OpsJobRow = { id: string; title: string; status: string; deadline: Date | string | null };
  type OpsData = { role: "OPS_MANAGER"; jobs: OpsJobRow[]; breakdown: Array<{ status: string; _count: { _all: number } }> };
  type LeadRow = { id: string; companyName: string; contact: string; stage: "PROSPECT" | "CONTACTED" | "DEMO_SCHEDULED" | "CONVERTED" };
  type SalesData = { role: "SALES"; leads: LeadRow[]; openJobCount: number };
  type DisputeRow = { id: string; reason: string; status: string; job?: { title?: string } };
  type SupportData = { role: "SUPPORT"; disputes: DisputeRow[] };
  type DashboardData = OpsData | SalesData | SupportData | null;

  const data = (dashboard.data ?? null) as unknown as DashboardData;

  const updateLeadStage = useMutation({
    mutationFn: (input: { leadId: string; stage: LeadRow["stage"] }) => trpc.admin.updateLeadStage.mutate(input),
    onSuccess: () => toast.success("Lead updated."),
  });

  const resolveDispute = useMutation({
    mutationFn: (input: { disputeId: string; resolution: string; notifyParties: boolean }) =>
      trpc.admin.resolveDispute.mutate(input),
    onSuccess: () => toast.success("Dispute resolved."),
  });

  const opsColumns: GridColDef<OpsJobRow>[] = [
    { field: "title", headerName: "Job", flex: 1.2, minWidth: 220 },
    { field: "status", headerName: "Status", width: 140 },
    {
      field: "deadline",
      headerName: "Deadline",
      width: 140,
      valueFormatter: (value: unknown) => (value ? new Date(value as Date).toLocaleDateString("en-IN") : "-"),
    },
  ];

  const [resolutionNotes, setResolutionNotes] = useState("");

  const leads: LeadRow[] = data && data.role === "SALES" ? data.leads : [];
  const disputes: DisputeRow[] = data && data.role === "SUPPORT" ? data.disputes : [];
  const assignedJobs: OpsJobRow[] = data && data.role === "OPS_MANAGER" ? data.jobs : [];

  const stages = ["PROSPECT", "CONTACTED", "DEMO_SCHEDULED", "CONVERTED"] as const;
  const isStage = (value: string): value is LeadRow["stage"] => (stages as readonly string[]).includes(value);

  return (
    <Stack spacing={3}>
      <PageHeader title="Employee dashboard" subtitle={`Role: ${internalRole.replaceAll("_", " ")}`} />

      {internalRole === "OPS_MANAGER" ? (
        <Stack spacing={2}>
          <Typography variant="h3">Assigned jobs</Typography>
          <DataTable columns={opsColumns} rows={assignedJobs} loading={dashboard.isLoading} />
          {assignedJobs[0] ? (
            <Box>
              <Typography variant="h3" sx={{ mb: 1 }}>
                Status timeline (sample)
              </Typography>
              <JobStatusTimeline
                entries={[
                  { stage: "CONFIRMED", completedAt: new Date().toISOString(), actorName: "System" },
                  { stage: "IN_PROGRESS" },
                  { stage: "DISPATCHED" },
                  { stage: "DELIVERED" },
                ]}
              />
            </Box>
          ) : null}
        </Stack>
      ) : null}

      {internalRole === "SALES" ? (
        <Stack spacing={2}>
          <Typography variant="h3">Lead pipeline</Typography>
          <DndContext
            onDragEnd={(event: DragEndEvent) => {
              const leadId = String(event.active.id);
              const stage = String(event.over?.id ?? "");
              if (!isStage(stage)) return;
              updateLeadStage.mutate({ leadId, stage });
            }}
          >
            <Grid2 container spacing={2}>
              {stages.map((stage) => (
                <Grid2 key={stage} size={{ xs: 12, md: 3 }}>
                  <Stack spacing={1} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 2, p: 1.5, minHeight: 220 }}>
                    <Typography fontWeight={700}>{stage.replaceAll("_", " ")}</Typography>
                    {leads
                      .filter((l) => l.stage === stage)
                      .map((lead) => (
                        <Box key={lead.id} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 2, p: 1 }}>
                          <Typography variant="subtitle2">{lead.companyName}</Typography>
                          <Typography color="text.secondary" variant="body2">
                            {lead.contact}
                          </Typography>
                        </Box>
                      ))}
                  </Stack>
                </Grid2>
              ))}
            </Grid2>
          </DndContext>
        </Stack>
      ) : null}

      {internalRole === "SUPPORT" ? (
        <Stack spacing={2}>
          <Typography variant="h3">Dispute queue</Typography>
          {disputes.map((d) => (
            <Box key={d.id} sx={{ border: "1px solid", borderColor: "divider", borderRadius: 2, p: 2 }}>
              <Stack direction="row" justifyContent="space-between" spacing={2}>
                <Typography fontWeight={700}>{d.job?.title ?? "Job"}</Typography>
                <Chip label={d.status} size="small" />
              </Stack>
              <Typography color="text.secondary" variant="body2" sx={{ mt: 0.5 }}>
                {d.reason}
              </Typography>
              <Stack direction={{ xs: "column", md: "row" }} spacing={1.5} sx={{ mt: 1.5, alignItems: { md: "center" } }}>
                <TextField fullWidth label="Resolution notes" value={resolutionNotes} onChange={(e) => setResolutionNotes(e.target.value)} />
                <TextField
                  label="Notify"
                  select
                  value="yes"
                  onChange={() => {}}
                  sx={{ width: { xs: "100%", md: 140 } }}
                >
                  <MenuItem value="yes">Yes</MenuItem>
                </TextField>
                <Chip
                  clickable
                  color="success"
                  label="Resolve"
                  onClick={() => resolveDispute.mutate({ disputeId: d.id, resolution: resolutionNotes || "Resolved by support.", notifyParties: true })}
                />
              </Stack>
            </Box>
          ))}
        </Stack>
      ) : null}
    </Stack>
  );
}