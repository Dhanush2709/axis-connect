import { Stack } from "@mui/material";

import { PageHeader } from "@components/ui/PageHeader";
import { MessagesModerationTable } from "@features/admin";

export default function Page() {
  return (
    <Stack spacing={3}>
      <PageHeader title="Messages" subtitle="Review platform messaging, escalations, and moderation queues." />
      <MessagesModerationTable />
    </Stack>
  );
}