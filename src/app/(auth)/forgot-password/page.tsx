"use client";

import { Button, Stack, TextField, Typography } from "@mui/material";

export default function ForgotPasswordPage() {
  return (
    <Stack spacing={3}>
      <Stack spacing={1}>
        <Typography variant="h4">Forgot password</Typography>
        <Typography color="text.secondary">Request a reset link for your Axis Connect account.</Typography>
      </Stack>
      <TextField fullWidth label="Email address" type="email" />
      <Button variant="contained">Send reset link</Button>
    </Stack>
  );
}