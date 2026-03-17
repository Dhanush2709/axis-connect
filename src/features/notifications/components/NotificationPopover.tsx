'use client';

import AccessTimeIcon from "@mui/icons-material/AccessTime";
import DoneAllIcon from "@mui/icons-material/DoneAll";
import { Box, Divider, Link, List, ListItemButton, ListItemText, Popover, Stack, Typography } from "@mui/material";
import { useRouter } from "next/navigation";

import { formatDateTime } from "@/lib/utils/formatters";
import { useNotifications } from "../hooks/useNotifications";

export interface NotificationPopoverProps {
  anchorEl: HTMLElement | null;
  onClose: () => void;
}

export function NotificationPopover({ anchorEl, onClose }: NotificationPopoverProps) {
  const router = useRouter();
  const { notifications, markAllRead } = useNotifications();

  return (
    <Popover anchorEl={anchorEl} onClose={onClose} open={Boolean(anchorEl)}>
      <Box sx={{ width: 380 }}>
        <Stack alignItems="center" direction="row" justifyContent="space-between" sx={{ px: 2, py: 1.5 }}>
          <Typography variant="subtitle1">Notifications</Typography>
          <Link
            component="button"
            onClick={() => {
              markAllRead.mutate();
            }}
            sx={{ display: "inline-flex", alignItems: "center", gap: 0.5 }}
            underline="hover"
          >
            <DoneAllIcon fontSize="small" />
            Mark all read
          </Link>
        </Stack>
        <Divider />

        <List sx={{ maxHeight: 400, overflowY: "auto" }}>
          {notifications.length ? (
            notifications.map((n) => (
              <ListItemButton
                key={n.id}
                onClick={() => {
                  if (n.link) router.push(n.link);
                  onClose();
                }}
                sx={{
                  alignItems: "flex-start",
                  bgcolor: n.readAt ? "transparent" : "action.hover",
                }}
              >
                <ListItemText
                  primary={<Typography fontWeight={600}>{n.title}</Typography>}
                  secondary={
                    <Stack spacing={0.5}>
                      <Typography color="text.secondary" sx={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }} variant="body2">
                        {n.body}
                      </Typography>
                      <Stack alignItems="center" direction="row" spacing={0.5}>
                        <AccessTimeIcon fontSize="inherit" />
                        <Typography color="text.secondary" variant="caption">
                          {formatDateTime(n.createdAt)}
                        </Typography>
                      </Stack>
                    </Stack>
                  }
                />
              </ListItemButton>
            ))
          ) : (
            <Stack sx={{ p: 2 }}>
              <Typography color="text.secondary">No notifications yet.</Typography>
            </Stack>
          )}
        </List>
      </Box>
    </Popover>
  );
}
