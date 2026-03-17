"use client";

import { useState } from "react";

import GoogleIcon from "@mui/icons-material/Google";
import { Alert, Button, Stack } from "@mui/material";
import { signIn } from "next-auth/react";

import type { AuthProvider } from "../types/auth.types";

export interface OAuthButtonsProps {
  providers?: AuthProvider[];
  onProviderClick?: (provider: AuthProvider) => void | Promise<void>;
}

export function OAuthButtons({ providers = ["google"], onProviderClick }: OAuthButtonsProps) {
  const [error, setError] = useState<string | null>(null);

  const handleProviderClick = async (provider: AuthProvider) => {
    setError(null);

    try {
      if (onProviderClick) {
        await onProviderClick(provider);
        return;
      }

      await signIn(provider, { callbackUrl: "/" });
    } catch (providerError) {
      setError(providerError instanceof Error ? providerError.message : "Unable to continue with Google.");
    }
  };

  return (
    <Stack spacing={1.5}>
      {error ? <Alert severity="error">{error}</Alert> : null}
      {providers.map((provider) => (
        <Button key={provider} onClick={() => handleProviderClick(provider)} startIcon={<GoogleIcon />} variant="outlined">
          Continue with Google
        </Button>
      ))}
    </Stack>
  );
}