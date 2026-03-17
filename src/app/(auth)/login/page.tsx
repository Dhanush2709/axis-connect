import { LoginForm } from "@features/auth";
import { Suspense } from "react";

import { Box, CircularProgress } from "@mui/material";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <Box display="flex" justifyContent="center" sx={{ py: 8 }}>
          <CircularProgress />
        </Box>
      }
    >
      <LoginForm />
    </Suspense>
  );
}