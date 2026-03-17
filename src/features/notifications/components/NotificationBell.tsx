'use client';

import NotificationsOutlinedIcon from "@mui/icons-material/NotificationsOutlined";
import { Badge, IconButton } from "@mui/material";

import { useNotifications } from "../hooks/useNotifications";

export interface NotificationBellProps {
  onClick?: (anchor: HTMLElement) => void;
}

export function NotificationBell({ onClick }: NotificationBellProps) {
  const { unreadCount } = useNotifications();
  return (
    <IconButton onClick={(e) => onClick?.(e.currentTarget)}>
      <Badge badgeContent={Math.min(unreadCount, 99)} color="error">
        <NotificationsOutlinedIcon />
      </Badge>
    </IconButton>
  );
}
