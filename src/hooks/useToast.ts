'use client';

import { useMemo } from "react";

import { useUiStore } from "@store/uiStore";

export type ToastSeverity = "success" | "info" | "warning" | "error";

export function useToast() {
  const pushToast = useUiStore((s) => s.pushToast);

  return useMemo(
    () => ({
      success: (message: string) => pushToast({ message, severity: "success" }),
      info: (message: string) => pushToast({ message, severity: "info" }),
      warning: (message: string) => pushToast({ message, severity: "warning" }),
      error: (message: string) => pushToast({ message, severity: "error" }),
    }),
    [pushToast],
  );
}
