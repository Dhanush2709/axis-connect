import { Stack } from "@mui/material";

import { EmptyState } from "@components/ui/EmptyState";
import { PageHeader } from "@components/ui/PageHeader";

export default function Page() {
  return (
    <Stack spacing={3}>
      <PageHeader title="Vendor messages" subtitle="Coordinate with customers and the platform team in-app." />
      <EmptyState title="Vendor messages" description="Coordinate with customers and the platform team in-app." />
    </Stack>
  );
}