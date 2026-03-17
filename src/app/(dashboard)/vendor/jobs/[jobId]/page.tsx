import { Stack } from "@mui/material";

import { EmptyState } from "@components/ui/EmptyState";
import { PageHeader } from "@components/ui/PageHeader";

interface PageProps {
  params: Promise<{ jobId: string }>;
}

export default async function VendorJobPage({ params }: PageProps) {
  const { jobId } = await params;

  return (
    <Stack spacing={3}>
      <PageHeader title={`Vendor job ${jobId}`} subtitle="Review scope, delivery expectations, and quote state for this job." />
      <EmptyState title="Vendor job detail" description="Compose vendor-side job insight widgets and messaging modules here." />
    </Stack>
  );
}