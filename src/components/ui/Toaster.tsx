"use client";

import { Alert, IconButton, Snackbar, Stack } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

import { useUiStore } from "@store/uiStore";

export function Toaster() {
  const toasts = useUiStore((s) => s.toastQueue);
  const dismiss = useUiStore((s) => s.dismissToast);

  return (
    <Stack spacing={1} sx={{ position: "fixed", right: 16, bottom: 16, zIndex: 1500 }}>
      {toasts.map((t) => (
        <Snackbar
          key={t.id}
          open
          autoHideDuration={4000}
          onClose={() => dismiss(t.id)}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        >
          <Alert
            severity={t.severity}
            action={
              <IconButton color="inherit" size="small" onClick={() => dismiss(t.id)}>
                <CloseIcon fontSize="small" />
              </IconButton>
            }
            sx={{ width: "100%" }}
          >
            {t.message}
          </Alert>
        </Snackbar>
      ))}
    </Stack>
  );
}

