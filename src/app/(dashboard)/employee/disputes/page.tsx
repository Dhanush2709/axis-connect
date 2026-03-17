import { Stack } from "@mui/material";

import { EmptyState } from "@components/ui/EmptyState";
import { PageHeader } from "@components/ui/PageHeader";

export default function Page() {
  return (
    <Stack spacing={3}>
      <PageHeader title="Disputes" subtitle="Resolve disputes between customers and vendors with audit visibility." />
      <EmptyState title="Disputes" description="Resolve disputes between customers and vendors with audit visibility." />
    </Stack>
  );
}