'use client';

import { Box, Stack, Typography } from "@mui/material";

export interface TypingIndicatorProps {
  label?: string;
  visible: boolean;
}

export function TypingIndicator({ label = "Vendor is typing…", visible }: TypingIndicatorProps) {
  if (!visible) return null;

  return (
    <Stack alignItems="center" direction="row" spacing={1} sx={{ py: 1 }}>
      <Box
        sx={{
          display: "inline-flex",
          gap: 0.5,
          "& span": {
            width: 6,
            height: 6,
            borderRadius: "50%",
            bgcolor: "grey.500",
            display: "inline-block",
            animation: "typing 1.2s infinite ease-in-out",
          },
          "& span:nth-of-type(2)": { animationDelay: "0.2s" },
          "& span:nth-of-type(3)": { animationDelay: "0.4s" },
          "@keyframes typing": {
            "0%, 80%, 100%": { transform: "scale(0.8)", opacity: 0.5 },
            "40%": { transform: "scale(1)", opacity: 1 },
          },
        }}
      >
        <span />
        <span />
        <span />
      </Box>
      <Typography color="text.secondary" variant="body2">
        {label}
      </Typography>
    </Stack>
  );
}
