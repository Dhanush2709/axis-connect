'use client';

import { useMemo, useState } from "react";

import SendIcon from "@mui/icons-material/Send";
import { Box, Chip, Divider, IconButton, Stack, TextField, Typography } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";

import { createAxisTrpcClient } from "@/lib/trpc/client";
import type { JobStatus } from "@/features/jobs";

import { useJobMessages } from "../hooks/useJobMessages";
import { useTypingIndicator } from "../hooks/useTypingIndicator";
import { ConversationList } from "./ConversationList";
import { MessageBubble } from "./MessageBubble";
import { TypingIndicator } from "./TypingIndicator";

export interface ChatPanelProps {
  jobId: string;
  jobTitle: string;
  jobStatus: JobStatus;
}

export function ChatPanel({ jobId, jobTitle, jobStatus }: ChatPanelProps) {
  const { data: session } = useSession();
  const selfId = session?.user?.id ?? "";
  const trpc = useMemo(() => createAxisTrpcClient(), []);

  const conversations = useQuery({
    queryKey: ["messages", "conversations"],
    queryFn: () => trpc.messages.getConversationList.query(),
  });

  const { messages, sendMessage, scrollRef } = useJobMessages(jobId);
  const typing = useTypingIndicator(jobId, { selfId });

  const [draft, setDraft] = useState("");
  const disabled = jobStatus === "CANCELLED" || jobStatus === "DELIVERED";

  return (
    <Box sx={{ display: "flex", height: "calc(100vh - 128px)", border: "1px solid", borderColor: "divider", borderRadius: 2, overflow: "hidden" }}>
      <Box sx={{ width: 280, borderRight: "1px solid", borderColor: "divider", p: 1.5 }}>
        <Typography fontWeight={700} sx={{ px: 1, py: 1 }} variant="subtitle1">
          Conversations
        </Typography>
        <ConversationList conversations={conversations.data ?? []} selectedJobId={jobId} />
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <Box sx={{ height: 64, px: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Stack spacing={0.25}>
            <Typography variant="subtitle1">{jobTitle}</Typography>
            <Typography color="text.secondary" variant="caption">
              Thread
            </Typography>
          </Stack>
          <Chip label={jobStatus} size="small" />
        </Box>
        <Divider />

        <Box ref={scrollRef} sx={{ flex: 1, overflowY: "auto", p: 2, display: "flex", flexDirection: "column", gap: 1.25 }}>
          {messages.map((m) => (
            <MessageBubble key={m.id} message={{ ...m, isOwn: m.senderId === selfId }} />
          ))}
          <TypingIndicator visible={typing.isOtherTyping} />
        </Box>

        <Divider />
        <Box sx={{ p: 1.5, height: 72, display: "flex", alignItems: "center", gap: 1 }}>
          <Box sx={{ flex: 1 }}>
            <TextField
              fullWidth
              disabled={disabled}
              maxRows={3}
              multiline
              onChange={(e) => {
                setDraft(e.target.value);
                typing.broadcastTyping();
              }}
              value={draft}
              placeholder="Type a message…"
            />
            <Typography align="right" color="text.secondary" variant="caption">
              {draft.length}/1000
            </Typography>
          </Box>
          <IconButton
            color="secondary"
            disabled={disabled || !draft.trim()}
            onClick={async () => {
              const content = draft.trim();
              if (!content) return;
              setDraft("");
              await sendMessage(content);
            }}
          >
            <SendIcon />
          </IconButton>
        </Box>
      </Box>
    </Box>
  );
}
