'use client';

import { useEffect, useMemo } from "react";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";

import { subscribeToNotifications } from "@/lib/realtime/channels";
import { createAxisTrpcClient } from "@/lib/trpc/client";
import { useNotificationStore } from "@/store/notificationStore";

export function useNotifications() {
  const { data: session } = useSession();
  const userId = session?.user?.id ?? null;
  const trpc = useMemo(() => createAxisTrpcClient(), []);
  const queryClient = useQueryClient();
  const store = useNotificationStore();

  const list = useQuery({
    queryKey: ["notifications", "list"],
    queryFn: () => trpc.notifications.getNotifications.query({ limit: 20 }),
    enabled: Boolean(userId),
  });

  const unreadCount = useQuery({
    queryKey: ["notifications", "unreadCount"],
    queryFn: () => trpc.notifications.getUnreadCount.query(),
    enabled: Boolean(userId),
  });

  const markAllRead = useMutation({
    mutationFn: () => trpc.notifications.markAllRead.mutate(),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["notifications", "list"] }),
        queryClient.invalidateQueries({ queryKey: ["notifications", "unreadCount"] }),
      ]);
      store.markAllRead();
    },
  });

  useEffect(() => {
    const items = (list.data ?? []).map((n) => ({
      id: n.id,
      title: n.title,
      read: Boolean(n.readAt),
      createdAt: n.createdAt.toISOString(),
    }));
    store.setNotifications(items);
  }, [list.data, store]);

  useEffect(() => {
    const count = unreadCount.data ?? store.unreadCount;
    document.title = count > 0 ? `(${Math.min(count, 99)}) Axis Connect` : "Axis Connect";
  }, [store.unreadCount, unreadCount.data]);

  useEffect(() => {
    if (!userId) return;
    const channel = subscribeToNotifications(userId);
    if (!channel) return;

    channel
      .on("broadcast", { event: "new_notification" }, () => {
        void Promise.all([
          queryClient.invalidateQueries({ queryKey: ["notifications", "list"] }),
          queryClient.invalidateQueries({ queryKey: ["notifications", "unreadCount"] }),
        ]);
      })
      .subscribe();

    return () => {
      void channel.unsubscribe();
    };
  }, [queryClient, userId]);

  return {
    notifications: list.data ?? [],
    unreadCount: unreadCount.data ?? store.unreadCount,
    isLoading: list.isLoading,
    markAllRead,
  };
}
