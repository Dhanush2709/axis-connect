"use client";

import { Timeline, TimelineConnector, TimelineContent, TimelineDot, TimelineItem, TimelineSeparator } from "@mui/lab";
import { Stack, Typography } from "@mui/material";

import type { AuditLogRow } from "../hooks/useAdminDashboard";

export interface ActivityLogTimelineProps {
  rows: AuditLogRow[];
  loading?: boolean;
}

export function ActivityLogTimeline({ rows, loading = false }: ActivityLogTimelineProps) {
  if (loading) {
    return <Typography color="text.secondary">Loading activity…</Typography>;
  }

  return (
    <Timeline sx={{ p: 0, m: 0 }}>
      {rows.map((row, idx) => (
        <TimelineItem key={row.id} sx={{ minHeight: 56 }}>
          <TimelineSeparator>
            <TimelineDot color={row.action.includes("REJECTED") ? "warning" : row.action.includes("APPROVED") ? "success" : "primary"} />
            {idx < rows.length - 1 ? <TimelineConnector /> : null}
          </TimelineSeparator>
          <TimelineContent sx={{ py: 1.25 }}>
            <Stack spacing={0.25}>
              <Typography fontWeight={600} variant="body2">
                {row.action.replaceAll("_", " ")}
              </Typography>
              <Typography color="text.secondary" variant="body2">
                {row.actorName} · {new Date(row.createdAt).toLocaleString("en-IN")}
              </Typography>
            </Stack>
          </TimelineContent>
        </TimelineItem>
      ))}
    </Timeline>
  );
}

