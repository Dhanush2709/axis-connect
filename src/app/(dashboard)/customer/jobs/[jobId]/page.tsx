import { Stack } from "@mui/material";

import { EmptyState } from "@components/ui/EmptyState";
import { PageHeader } from "@components/ui/PageHeader";

interface PageProps {
  params: Promise<{ jobId: string }>;
}

export default async function CustomerJobPage({ params }: PageProps) {
  const { jobId } = await params;

  return (
    <Stack spacing={3}>
      <PageHeader title={`Job ${jobId}`} subtitle="Inspect status, matched vendors, quotes, and job timeline details." />
      <EmptyState title="Job detail scaffold" description="Compose customer-side job detail widgets from feature exports and tRPC data hooks here." />
    </Stack>
  );
}