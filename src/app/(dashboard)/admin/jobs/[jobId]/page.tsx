import { Stack } from "@mui/material";

import { EmptyState } from "@components/ui/EmptyState";
import { PageHeader } from "@components/ui/PageHeader";

interface PageProps {
  params: Promise<{ jobId: string }>;
}

export default async function AdminJobDetailPage({ params }: PageProps) {
  const { jobId } = await params;

  return (
    <Stack spacing={3}>
      <PageHeader title={`Job ${jobId}`} subtitle="Investigate job lifecycle, vendor matching, and escalations." />
      <EmptyState title="Admin job detail" description="Add status timelines, moderation tools, and audit-linked actions here." />
    </Stack>
  );
}