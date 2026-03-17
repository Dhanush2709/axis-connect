'use client';

import { useCallback, useEffect, useMemo, useRef } from "react";

import type { InfiniteData } from "@tanstack/react-query";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { createAxisTrpcClient } from "@/lib/trpc/client";
import { subscribeToJob } from "@/lib/realtime/channels";

import type { ChatMessage } from "../types/message.types";

type MessagesPage = { items: ChatMessage[]; nextCursor: string | null };

export function useJobMessages(jobId: string) {
  const trpc = useMemo(() => createAxisTrpcClient(), []);
  const queryClient = useQueryClient();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const channelRef = useRef<ReturnType<typeof subscribeToJob> | null>(null);

  const messagesQuery = useInfiniteQuery({
    queryKey: ["messages", "job", jobId],
    queryFn: ({ pageParam }) => trpc.messages.getJobMessages.query({ jobId, cursor: pageParam ?? null }),
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    initialPageParam: null as string | null,
  });

  const messages = (messagesQuery.data?.pages.flatMap((p) => p.items) ?? []) as ChatMessage[];

  const sendMessageMutation = useMutation({
    mutationFn: (content: string) => trpc.messages.sendMessage.mutate({ jobId, content }),
    onSuccess: async (message) => {
      // Broadcast to other subscribers without refetch.
      channelRef.current?.send({ type: "broadcast", event: "new_message", payload: message });

      // Scroll to bottom
      setTimeout(() => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }), 50);
    },
  });

  useEffect(() => {
    const channel = subscribeToJob(jobId);
    if (!channel) return;
    channelRef.current = channel;

    channel
      .on("broadcast", { event: "new_message" }, ({ payload }) => {
        const message = payload as ChatMessage;
        queryClient.setQueryData<InfiniteData<MessagesPage>>(["messages", "job", jobId], (data) => {
          if (!data) return data;
          const already = data.pages.some((p) => p.items.some((m) => m.id === message.id));
          if (already) return data;

          // Pages are ascending (oldest -> newest) because router reverses.
          const lastIdx = data.pages.length - 1;
          const nextPages = data.pages.map((p, idx) =>
            idx === lastIdx ? { ...p, items: [...p.items, message] } : p,
          );
          return { ...data, pages: nextPages };
        });
      })
      .subscribe();

    return () => {
      channelRef.current = null;
      void channel.unsubscribe();
    };
  }, [jobId, queryClient]);

  const loadMore = useCallback(() => {
    if (messagesQuery.hasNextPage && !messagesQuery.isFetchingNextPage) {
      void messagesQuery.fetchNextPage();
    }
  }, [messagesQuery]);

  const sendMessage = useCallback(
    async (content: string) => {
      await sendMessageMutation.mutateAsync(content);
    },
    [sendMessageMutation],
  );

  return {
    messages,
    sendMessage,
    isLoading: messagesQuery.isLoading,
    hasMore: Boolean(messagesQuery.hasNextPage),
    loadMore,
    scrollRef,
  };
}
