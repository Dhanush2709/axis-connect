'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { subscribeToTyping } from "@/lib/realtime/channels";

export function useTypingIndicator(jobId: string, opts?: { selfId?: string; debounceMs?: number }) {
  const [isOtherTyping, setIsOtherTyping] = useState(false);
  const debounceMs = opts?.debounceMs ?? 500;
  const lastSentRef = useRef<number>(0);

  useEffect(() => {
    const channel = subscribeToTyping(jobId);
    if (!channel) return;

    channel
      .on("broadcast", { event: "typing" }, ({ payload }) => {
        if (payload?.userId && payload.userId === opts?.selfId) return;
        setIsOtherTyping(true);
        setTimeout(() => setIsOtherTyping(false), 1200);
      })
      .subscribe();

    return () => {
      void channel.unsubscribe();
    };
  }, [jobId, opts?.selfId]);

  const broadcastTyping = useCallback(() => {
    const now = Date.now();
    if (now - lastSentRef.current < debounceMs) return;
    lastSentRef.current = now;

    const channel = subscribeToTyping(jobId);
    channel?.send({ type: "broadcast", event: "typing", payload: { userId: opts?.selfId ?? "unknown" } });
    channel?.unsubscribe();
  }, [debounceMs, jobId, opts?.selfId]);

  return useMemo(
    () => ({
      isOtherTyping,
      broadcastTyping,
    }),
    [broadcastTyping, isOtherTyping],
  );
}
