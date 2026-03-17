import { Stack } from "@mui/material";

import { EmptyState } from "@components/ui/EmptyState";
import { PageHeader } from "@components/ui/PageHeader";

export default function Page() {
  return (
    <Stack spacing={3}>
      <PageHeader title="Quotes" subtitle="Create, revise, and track submitted quotes." />
      <EmptyState title="Quotes" description="Create, revise, and track submitted quotes." />
    </Stack>
  );
}