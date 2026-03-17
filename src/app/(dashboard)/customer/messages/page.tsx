import { Stack } from "@mui/material";

import { EmptyState } from "@components/ui/EmptyState";
import { PageHeader } from "@components/ui/PageHeader";

export default function Page() {
  return (
    <Stack spacing={3}>
      <PageHeader title="Customer messages" subtitle="Message matched vendors without exposing direct contact details." />
      <EmptyState title="Customer messages" description="Message matched vendors without exposing direct contact details." />
    </Stack>
  );
}