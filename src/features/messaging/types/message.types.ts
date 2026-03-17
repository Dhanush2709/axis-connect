import type { UserRole } from "@/types/api.types";

export type MessageAuthorRole = UserRole | "system";

export type ChatMessage = {
  id: string;
  jobId: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: Date;
  isRead: boolean;
  isFiltered: boolean;
};

export type ConversationSummary = {
  jobId: string;
  jobTitle: string;
  lastMessage: string;
  lastActivityAt: Date;
  unreadCount: number;
};
