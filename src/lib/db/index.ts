import { PrismaClient } from "@prisma/client";

import { roleStorage } from "./roleContext";

const globalForPrisma = globalThis as typeof globalThis & {
  prisma?: PrismaClient;
};

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query", "warn", "error"] : ["error"],
  });

function containsRestrictedKeys(value: unknown, keys: Set<string>): boolean {
  if (!value || typeof value !== "object") return false;
  if (Array.isArray(value)) return value.some((v) => containsRestrictedKeys(v, keys));

  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (keys.has(k)) return true;
    if (containsRestrictedKeys(v, keys)) return true;
  }
  return false;
}

const VENDOR_RESTRICTED = new Set(["phone", "email", "website", "fullAddress", "gstNumber", "ownerName"]);
const CUSTOMER_RESTRICTED = new Set(["contactPerson", "phone", "email"]);

type PrismaMiddleware = (params: unknown, next: (params: unknown) => Promise<unknown>) => Promise<unknown>;

const globalForMiddleware = globalThis as typeof globalThis & {
  __axisPrismaContactGuardRegistered?: boolean;
};

const useFn: unknown = (db as unknown as { $use?: (mw: PrismaMiddleware) => void }).$use;
if (typeof useFn === "function" && !globalForMiddleware.__axisPrismaContactGuardRegistered) {
  globalForMiddleware.__axisPrismaContactGuardRegistered = true;
  (useFn as (mw: PrismaMiddleware) => void)(async (params, next) => {
    const result = await next(params);

    const role = roleStorage.getStore()?.role;
    if (role !== "customer" && role !== "vendor") return result;

    // Guardrail: prevent accidental leakage of contact fields in restricted roles.
    // This is intentionally broad and will throw if these keys appear anywhere in returned data.
    if (containsRestrictedKeys(result, VENDOR_RESTRICTED) || containsRestrictedKeys(result, CUSTOMER_RESTRICTED)) {
      throw new Error("Security violation: restricted contact fields were returned in this role context.");
    }

    return result;
  });
}

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}

export default db;