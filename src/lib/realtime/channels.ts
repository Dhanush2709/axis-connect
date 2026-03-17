import type { RealtimeChannel } from "@supabase/supabase-js";

import { createRealtimeClient } from "./client";

export function subscribeToJob(jobId: string): RealtimeChannel | null {
  const client = createRealtimeClient();
  return client?.channel(`message:job:${jobId}`) ?? null;
}

export function subscribeToNotifications(userId: string): RealtimeChannel | null {
  const client = createRealtimeClient();
  return client?.channel(`notifications:${userId}`) ?? null;
}

export function subscribeToTyping(jobId: string): RealtimeChannel | null {
  const client = createRealtimeClient();
  return client?.channel(`typing:job:${jobId}`, { config: { presence: { key: jobId } } }) ?? null;
}