import { Stack } from "@mui/material";

import { EmptyState } from "@components/ui/EmptyState";
import { PageHeader } from "@components/ui/PageHeader";

export default function Page() {
  return (
    <Stack spacing={3}>
      <PageHeader title="Customer jobs" subtitle="Browse every job created by the logged-in customer account." />
      <EmptyState title="Customer jobs" description="Browse every job created by the logged-in customer account." />
    </Stack>
  );
}