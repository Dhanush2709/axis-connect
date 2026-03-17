"use client";

import { useMemo } from "react";

import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";

import { createAxisTrpcClient } from "@lib/trpc/client";

export function useEmployeeDashboard() {
  const trpc = useMemo(() => createAxisTrpcClient(), []);
  const { data: session } = useSession();
  const internalRole = session?.user?.internalRole ?? "OPS_MANAGER";

  const dashboard = useQuery({
    queryKey: ["employee", "dashboard", internalRole],
    queryFn: () => trpc.admin.getEmployeeDashboard.query({ internalRole }),
    enabled: Boolean(session?.user?.id),
  });

  return { internalRole, dashboard };
}
