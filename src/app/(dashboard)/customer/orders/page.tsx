import { Stack } from "@mui/material";

import { EmptyState } from "@components/ui/EmptyState";
import { PageHeader } from "@components/ui/PageHeader";

export default function Page() {
  return (
    <Stack spacing={3}>
      <PageHeader title="Orders" subtitle="Track awarded jobs, purchase orders, and fulfillment milestones." />
      <EmptyState title="Orders" description="Track awarded jobs, purchase orders, and fulfillment milestones." />
    </Stack>
  );
}