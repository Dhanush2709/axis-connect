import { Ratelimit } from "@upstash/ratelimit";

import { redis } from "@lib/cache/client";

const limiters = {
  jobPost: redis ? new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(10, "1 h") }) : null,
  quoteSubmit: redis ? new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(20, "1 h") }) : null,
  messageSend: redis ? new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(60, "1 m") }) : null,
  loginAttempt: redis ? new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(5, "15 m") }) : null,
  apiGeneral: redis ? new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(100, "1 m") }) : null,
};

export type RateLimitType = keyof typeof limiters;

export async function rateLimit(type: RateLimitType, identifier: string) {
  const limiter = limiters[type];
  if (!limiter) {
    return { success: true, remaining: Number.POSITIVE_INFINITY, reset: new Date(Date.now() + 60_000) };
  }

  const result = await limiter.limit(`${type}:${identifier}`);
  return {
    success: result.success,
    remaining: result.remaining,
    reset: new Date(result.reset),
  };
}