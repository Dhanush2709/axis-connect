"use client";

import { useMemo } from "react";

import { Stack } from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";

import { PageHeader } from "@components/ui/PageHeader";
import { QuoteCompareTable } from "@features/jobs";
import { createAxisTrpcClient } from "@lib/trpc/client";

export default function CustomerJobQuotesPage() {
  const params = useParams<{ jobId: string }>();
  const jobId = params.jobId;
  const trpc = useMemo(() => createAxisTrpcClient(), []);
  const queryClient = useQueryClient();

  const quotes = useQuery({
    queryKey: ["jobs", jobId, "quotes"],
    queryFn: () => trpc.jobs.getJobQuotes.query({ jobId }),
  });

  const acceptQuote = useMutation({
    mutationFn: (quoteId: string) => trpc.jobs.acceptQuote.mutate({ quoteId }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["jobs", jobId, "quotes"] });
    },
  });

  return (
    <Stack spacing={3}>
      <PageHeader title="Quote comparison" subtitle="Evaluate vendor pricing and turnaround side by side." />
      <QuoteCompareTable rows={quotes.data ?? []} onAcceptQuote={(quoteId) => acceptQuote.mutate(quoteId)} />
    </Stack>
  );
}