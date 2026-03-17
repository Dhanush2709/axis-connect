import { Stack } from "@mui/material";

import { EmptyState } from "@components/ui/EmptyState";
import { PageHeader } from "@components/ui/PageHeader";

interface PageProps {
  params: Promise<{ vendorId: string }>;
}

export default async function AdminVendorDetailPage({ params }: PageProps) {
  const { vendorId } = await params;

  return (
    <Stack spacing={3}>
      <PageHeader title={`Vendor ${vendorId}`} subtitle="Review approval data, services, subscriptions, and compliance documents." />
      <EmptyState title="Vendor profile" description="Add approval actions, compliance checks, and subscription insight here." />
    </Stack>
  );
}