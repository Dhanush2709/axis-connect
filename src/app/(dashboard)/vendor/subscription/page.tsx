import { Stack } from "@mui/material";

import { EmptyState } from "@components/ui/EmptyState";
import { PageHeader } from "@components/ui/PageHeader";

export default function Page() {
  return (
    <Stack spacing={3}>
      <PageHeader title="Subscription" subtitle="Review plan limits, billing dates, and upgrade options." />
      <EmptyState title="Subscription" description="Review plan limits, billing dates, and upgrade options." />
    </Stack>
  );
}