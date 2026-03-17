export const cacheKeys = {
  jobMatches: (jobId: string) => `job:${jobId}:matches`,
  analyticsRevenue: "analytics:revenue",
  notifications: (userId: string) => `notifications:${userId}`,
  analytics: (procedureName: string, dateRangeHash: string) => `analytics:${procedureName}:${dateRangeHash}`,
};