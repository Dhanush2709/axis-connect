"use client";

import { useEffect } from "react";

import Link from "next/link";

import { Button, Stack, Typography } from "@mui/material";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: ErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Stack alignItems="center" justifyContent="center" spacing={2} sx={{ minHeight: "100vh", px: 3, textAlign: "center" }}>
      <Typography variant="h2">Axis Connect</Typography>
      <Typography variant="h3">Something went wrong</Typography>
      <Typography color="text.secondary" sx={{ maxWidth: 520 }}>
        We hit an unexpected issue while rendering this screen. You can retry, or go back to your dashboard.
      </Typography>
      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
        <Button onClick={reset} variant="contained">
          Try Again
        </Button>
        <Button component={Link} href="/" variant="outlined">
          Go Home
        </Button>
      </Stack>
    </Stack>
  );
}