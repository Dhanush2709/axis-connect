"use client";

import { Button, Stack, TextField, Typography } from "@mui/material";

export default function ResetPasswordPage() {
  return (
    <Stack spacing={3}>
      <Stack spacing={1}>
        <Typography variant="h4">Reset password</Typography>
        <Typography color="text.secondary">Choose a new password to secure your workspace.</Typography>
      </Stack>
      <TextField fullWidth label="New password" type="password" />
      <TextField fullWidth label="Confirm password" type="password" />
      <Button variant="contained">Update password</Button>
    </Stack>
  );
}