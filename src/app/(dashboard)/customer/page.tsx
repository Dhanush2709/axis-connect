import { Stack } from "@mui/material";

import { EmptyState } from "@components/ui/EmptyState";
import { PageHeader } from "@components/ui/PageHeader";

export default function Page() {
  return (
    <Stack spacing={3}>
      <PageHeader title="Customer dashboard" subtitle="Track active jobs, quotes, orders, and vendor engagement." />
      <EmptyState title="Customer dashboard" description="Track active jobs, quotes, orders, and vendor engagement." />
    </Stack>
  );
}