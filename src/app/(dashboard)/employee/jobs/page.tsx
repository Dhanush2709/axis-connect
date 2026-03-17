import { Stack } from "@mui/material";

import { EmptyState } from "@components/ui/EmptyState";
import { PageHeader } from "@components/ui/PageHeader";

export default function Page() {
  return (
    <Stack spacing={3}>
      <PageHeader title="Employee jobs" subtitle="Review jobs requiring manual intervention or escalation." />
      <EmptyState title="Employee jobs" description="Review jobs requiring manual intervention or escalation." />
    </Stack>
  );
}