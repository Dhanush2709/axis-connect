import { Stack } from "@mui/material";

import { EmptyState } from "@components/ui/EmptyState";
import { PageHeader } from "@components/ui/PageHeader";

export default function Page() {
  return (
    <Stack spacing={3}>
      <PageHeader title="Services" subtitle="Maintain service categories, operating regions, and qualification data." />
      <EmptyState title="Services" description="Maintain service categories, operating regions, and qualification data." />
    </Stack>
  );
}