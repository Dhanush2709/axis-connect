import type { DefaultErrorShape } from "@trpc/server/unstable-core-do-not-import";
import type { TRPCError } from "@trpc/server";
import { ZodError } from "zod";

import type { TRPCContext } from "@lib/trpc/server";

function getZodField(error: ZodError) {
  const first = error.issues[0];
  if (!first) return null;
  return first.path.join(".") || null;
}

export async function formatTrpcError(shape: DefaultErrorShape, error: TRPCError, ctx?: TRPCContext) {
  const cause = error.cause;
  const zod = cause instanceof ZodError ? cause : null;

  const field = zod ? getZodField(zod) : null;

  if (error.code === "INTERNAL_SERVER_ERROR" && ctx?.db) {
    try {
      await ctx.db.auditLog.create({
        data: {
          actorId: ctx.session?.user?.id ?? null,
          action: "INTERNAL_SERVER_ERROR",
          entity: "tRPC",
          metadata: {
            message: error.message,
            code: error.code,
          },
        },
      });
    } catch {
      // swallow to avoid recursive failures
    }
  }

  return {
    ...shape,
    data: {
      ...shape.data,
      code: error.code,
      message: error.message,
      field,
    },
  };
}