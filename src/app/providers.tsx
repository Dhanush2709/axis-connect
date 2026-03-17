"use client";

import { PropsWithChildren, useState } from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { SessionProvider } from "next-auth/react";

import { Toaster } from "@/components/ui/Toaster";
import { ThemeRegistry } from "@theme/ThemeRegistry";

function TRPCProvider({ children }: PropsWithChildren) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30000,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

export function AppProviders({ children }: PropsWithChildren) {
  return (
    <SessionProvider>
      <TRPCProvider>
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <ThemeRegistry>
            {children}
            <Toaster />
          </ThemeRegistry>
        </LocalizationProvider>
      </TRPCProvider>
    </SessionProvider>
  );
}