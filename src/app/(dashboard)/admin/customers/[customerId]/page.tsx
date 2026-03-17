import { Stack } from "@mui/material";

import { EmptyState } from "@components/ui/EmptyState";
import { PageHeader } from "@components/ui/PageHeader";

interface PageProps {
  params: Promise<{ customerId: string }>;
}

export default async function AdminCustomerDetailPage({ params }: PageProps) {
  const { customerId } = await params;

  return (
    <Stack spacing={3}>
      <PageHeader title={`Customer ${customerId}`} subtitle="Inspect customer account details, jobs, messages, and billing state." />
      <EmptyState title="Customer profile" description="Add customer profile cards, activity summaries, and support tooling here." />
    </Stack>
  );
}