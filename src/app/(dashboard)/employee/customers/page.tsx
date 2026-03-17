import { Stack } from "@mui/material";

import { EmptyState } from "@components/ui/EmptyState";
import { PageHeader } from "@components/ui/PageHeader";

export default function Page() {
  return (
    <Stack spacing={3}>
      <PageHeader title="Employee customers" subtitle="Support customer onboarding, approvals, and job success." />
      <EmptyState title="Employee customers" description="Support customer onboarding, approvals, and job success." />
    </Stack>
  );
}