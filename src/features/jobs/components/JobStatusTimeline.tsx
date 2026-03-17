'use client';

import {
  Timeline,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
  TimelineItem,
  TimelineSeparator,
} from "@mui/lab";
import { Stack, Typography } from "@mui/material";

import { formatDateTime } from "@/lib/utils/formatters";
import type { JobTimelineEntry, JobTimelineStage } from "../types/job.types";

export interface JobStatusTimelineProps {
  entries: JobTimelineEntry[];
}

const STAGES: { stage: JobTimelineStage; label: string }[] = [
  { stage: "CONFIRMED", label: "Confirmed" },
  { stage: "IN_PROGRESS", label: "In progress" },
  { stage: "DISPATCHED", label: "Dispatched" },
  { stage: "DELIVERED", label: "Delivered" },
];

export function JobStatusTimeline({ entries }: JobStatusTimelineProps) {
  const byStage = new Map(entries.map((e) => [e.stage, e]));

  return (
    <Timeline sx={{ m: 0, p: 0 }}>
      {STAGES.map(({ stage, label }, idx) => {
        const entry = byStage.get(stage);
        const isCompleted = Boolean(entry?.completedAt);

        return (
          <TimelineItem key={stage} sx={{ "&::before": { flex: 0, padding: 0 } }}>
            <TimelineSeparator>
              <TimelineDot color={isCompleted ? "primary" : "grey"} variant={isCompleted ? "filled" : "outlined"} />
              {idx < STAGES.length - 1 ? <TimelineConnector /> : null}
            </TimelineSeparator>
            <TimelineContent>
              <Stack spacing={0.25}>
                <Typography variant='subtitle2'>{label}</Typography>
                {entry?.completedAt ? (
                  <Typography color='text.secondary' variant='body2'>
                    {formatDateTime(entry.completedAt)}
                    {entry.actorName ? ` · ${entry.actorName}` : ""}
                  </Typography>
                ) : (
                  <Typography color='text.secondary' variant='body2'>
                    Pending
                  </Typography>
                )}
              </Stack>
            </TimelineContent>
          </TimelineItem>
        );
      })}
    </Timeline>
  );
}
