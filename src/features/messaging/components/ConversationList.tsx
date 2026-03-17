'use client';

import { Badge, List, ListItemButton, ListItemText } from "@mui/material";

import type { ConversationSummary } from "../types/message.types";

export interface ConversationListProps {
  conversations: ConversationSummary[];
  selectedJobId?: string;
  onSelect?: (jobId: string) => void;
}

export function ConversationList({ conversations, selectedJobId, onSelect }: ConversationListProps) {
  return (
    <List disablePadding>
      {conversations.map((conversation) => (
        <ListItemButton
          key={conversation.jobId}
          onClick={() => onSelect?.(conversation.jobId)}
          selected={conversation.jobId === selectedJobId}
          sx={{ borderRadius: 2, mb: 1, "&.Mui-selected": { bgcolor: "primary.light" } }}
        >
          <ListItemText
            primary={conversation.jobTitle}
            secondary={(conversation.lastMessage ?? "").slice(0, 40)}
            secondaryTypographyProps={{ noWrap: true }}
          />
          <Badge color="error" badgeContent={conversation.unreadCount} max={99} />
        </ListItemButton>
      ))}
    </List>
  );
}
