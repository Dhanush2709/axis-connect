import { initTRPC } from "@trpc/server";
import superjson from "superjson";

import { auth } from "@lib/auth/config";
import db from "@lib/db";
import { formatTrpcError } from "@lib/utils/errorHandler";
import { runWithRole } from "@lib/db/roleContext";

export async function createTRPCContext({ headers }: { headers: Headers }) {
  const session = await auth();
  const role = session?.user?.role ?? "anonymous";

  return runWithRole(role, async () => ({
    db,
    headers,
    session,
  }));
}

export type TRPCContext = Awaited<ReturnType<typeof createTRPCContext>>;

export const t = initTRPC.context<TRPCContext>().create({
  transformer: superjson,
  async errorFormatter({ shape, error, ctx }) {
    return await formatTrpcError(shape, error, ctx);
  },
});

export const createTRPCRouter = t.router;