'use client';

import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import { Box, Chip, Stack, Tooltip, Typography } from "@mui/material";

import { formatDateTime } from "@/lib/utils/formatters";
import type { ChatMessage } from "../types/message.types";

export interface MessageBubbleProps {
  message: ChatMessage & { isOwn: boolean; isSystem?: boolean };
}

export function MessageBubble({ message }: MessageBubbleProps) {
  if (message.isSystem) {
    return (
      <Stack alignItems="center" sx={{ py: 1 }}>
        <Chip label={message.content} size="small" />
      </Stack>
    );
  }

  return (
    <Box
      sx={{
        alignSelf: message.isOwn ? "flex-end" : "flex-start",
        bgcolor: message.isOwn ? "secondary.main" : "grey.100",
        borderRadius: 3,
        color: message.isOwn ? "secondary.contrastText" : "text.primary",
        maxWidth: "75%",
        px: 2,
        py: 1.25,
      }}
    >
      <Stack spacing={0.5}>
        <Stack alignItems="center" direction="row" spacing={0.75}>
          {message.isFiltered ? (
            <WarningAmberIcon sx={{ color: "warning.main" }} fontSize="small" />
          ) : null}
          <Typography sx={{ fontStyle: message.isFiltered ? "italic" : "normal", color: message.isFiltered ? "grey.600" : "inherit" }}>
            {message.content}
          </Typography>
        </Stack>
        <Tooltip title={formatDateTime(message.createdAt)}>
          <Typography sx={{ opacity: 0.8, textAlign: message.isOwn ? "right" : "left" }} variant="caption">
            {new Date(message.createdAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}
          </Typography>
        </Tooltip>
      </Stack>
    </Box>
  );
}
