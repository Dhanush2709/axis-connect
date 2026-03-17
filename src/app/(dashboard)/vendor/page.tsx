import { Stack } from "@mui/material";

import { EmptyState } from "@components/ui/EmptyState";
import { PageHeader } from "@components/ui/PageHeader";

export default function Page() {
  return (
    <Stack spacing={3}>
      <PageHeader title="Vendor dashboard" subtitle="Track matched jobs, quote activity, subscriptions, and service profile completeness." />
      <EmptyState title="Vendor dashboard" description="Track matched jobs, quote activity, subscriptions, and service profile completeness." />
    </Stack>
  );
}