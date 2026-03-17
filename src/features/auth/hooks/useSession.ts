"use client";

import { useEffect, useMemo } from "react";

import { useSession as useNextAuthSession } from "next-auth/react";

import { useAuthStore } from "@store/authStore";

export function useSession() {
  const session = useNextAuthSession();
  const hydrate = useAuthStore((state) => state.hydrate);
  const clear = useAuthStore((state) => state.clear);

  useEffect(() => {
    const user = session.data?.user;

    if (user) {
      hydrate({
        id: user.id,
        name: user.name ?? "",
        email: user.email ?? "",
        role: user.role,
        isActive: user.isActive,
      });
      return;
    }

    clear();
  }, [clear, hydrate, session.data?.user]);

  return useMemo(
    () => ({
      ...session,
      role: session.data?.user?.role ?? null,
      isActive: session.data?.user?.isActive ?? false,
    }),
    [session],
  );
}