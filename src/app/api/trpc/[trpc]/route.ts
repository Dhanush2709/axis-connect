import { fetchRequestHandler } from "@trpc/server/adapters/fetch";

import { appRouter } from "@lib/trpc/routers/_app";
import { createTRPCContext } from "@lib/trpc/server";

const handler = (request: Request) =>
  fetchRequestHandler({
    endpoint: "/api/trpc",
    req: request,
    router: appRouter,
    createContext: async () => createTRPCContext({ headers: request.headers }),
  });

export { handler as GET, handler as POST };