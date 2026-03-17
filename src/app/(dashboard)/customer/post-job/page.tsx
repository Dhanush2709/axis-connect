import { Stack } from "@mui/material";

import { PageHeader } from "@components/ui/PageHeader";
import { JobPostStepper } from "@features/jobs";

export default function PostJobPage() {
  return (
    <Stack spacing={3}>
      <PageHeader title="Post a job" subtitle="Route-level assembly for the customer job posting experience." />
      <JobPostStepper />
    </Stack>
  );
}