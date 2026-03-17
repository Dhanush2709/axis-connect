"use client";

import { useCallback, useMemo } from "react";

import { signIn as nextAuthSignIn, signOut as nextAuthSignOut } from "next-auth/react";

import { createAxisTrpcClient } from "@lib/trpc/client";

import type { LoginFormValues } from "../types/auth.types";
import { useSession } from "./useSession";

export function useAuth() {
  const session = useSession();
  const trpc = useMemo(() => createAxisTrpcClient(), []);

  const signIn = useCallback(async (values: LoginFormValues) => {
    return nextAuthSignIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
    });
  }, []);

  const signOut = useCallback(async () => {
    await nextAuthSignOut({ redirect: false });
  }, []);

  const forgotPassword = useCallback(
    async (email: string) => {
      return trpc.auth.forgotPassword.mutate({ email });
    },
    [trpc],
  );

  return {
    ...session,
    isAuthenticated: session.status === "authenticated",
    signIn,
    signOut,
    forgotPassword,
  };
}