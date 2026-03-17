import { Stack } from "@mui/material";

import { EmptyState } from "@components/ui/EmptyState";
import { PageHeader } from "@components/ui/PageHeader";

export default function Page() {
  return (
    <Stack spacing={3}>
      <PageHeader title="Subscriptions" subtitle="Manage plans, billing health, and upgrade conversions." />
      <EmptyState title="Subscriptions" description="Manage plans, billing health, and upgrade conversions." />
    </Stack>
  );
}