import { AsyncLocalStorage } from "node:async_hooks";

import type { UserRole } from "@/types/api.types";

export type RoleContext = { role: UserRole | "anonymous" };

export const roleStorage = new AsyncLocalStorage<RoleContext>();

export function runWithRole<T>(role: RoleContext["role"], fn: () => Promise<T>) {
  return roleStorage.run({ role }, fn);
}

