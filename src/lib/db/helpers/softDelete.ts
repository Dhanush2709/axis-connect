export interface SoftDeletePayload {
  deletedAt: Date;
}

export function buildSoftDeletePayload(): SoftDeletePayload {
  return {
    deletedAt: new Date(),
  };
}