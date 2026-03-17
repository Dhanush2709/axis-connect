"use client";

import type { ReactNode } from "react";

import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import { Avatar, Badge, Box, Divider, IconButton, List, ListItemButton, ListItemIcon, ListItemText, Stack, Tooltip, Typography } from "@mui/material";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";

export type NavItem = {
  label: string;
  href: string;
  icon: ReactNode;
  badgeCount?: number;
};

export interface SidebarProps {
  items: NavItem[];
  activeHref?: string;
  collapsed?: boolean;
  onNavigate?: () => void;
}

export function Sidebar({ items, activeHref, collapsed = false, onNavigate }: SidebarProps) {
  const session = useSession();
  const user = session.data?.user;

  return (
    <Stack
      component="aside"
      sx={{
        bgcolor: "#000051",
        color: "common.white",
        height: "100%",
        width: collapsed ? 64 : 260,
      }}
    >
      <Stack
        alignItems="center"
        direction="row"
        justifyContent={collapsed ? "center" : "space-between"}
        sx={{ height: 64, px: collapsed ? 0 : 2 }}
      >
        {collapsed ? null : (
          <Typography fontWeight={700} variant="h3">
            Axis Connect
          </Typography>
        )}
        <Tooltip title="Settings">
          <IconButton color="inherit" size="small">
            <SettingsOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Stack>
      <Divider sx={{ borderColor: "rgba(255,255,255,0.12)" }} />

      <Box sx={{ flex: 1, overflowY: "auto" }}>
        <List disablePadding sx={{ p: 1 }}>
          {items.map((item) => {
            const isActive = Boolean(activeHref && item.href === activeHref);
            return (
              <ListItemButton
                key={item.href}
                component={Link}
                href={item.href}
                onClick={onNavigate}
                sx={{
                  borderLeft: "4px solid transparent",
                  borderRadius: 1.5,
                  color: "common.white",
                  gap: 1.25,
                  mb: 0.5,
                  px: collapsed ? 1.5 : 1.25,
                  py: 1.1,
                  ...(isActive
                    ? {
                        bgcolor: "rgba(255,255,255,0.08)",
                        borderLeftColor: "secondary.main",
                      }
                    : {
                        "&:hover": { bgcolor: "rgba(255,255,255,0.05)" },
                      }),
                }}
              >
                <ListItemIcon sx={{ color: "common.white", minWidth: 0 }}>
                  {item.badgeCount ? (
                    <Badge badgeContent={item.badgeCount} color="secondary">
                      <Box sx={{ display: "flex", fontSize: 20 }}>{item.icon}</Box>
                    </Badge>
                  ) : (
                    <Box sx={{ display: "flex", fontSize: 20 }}>{item.icon}</Box>
                  )}
                </ListItemIcon>
                {collapsed ? null : <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 600 }} />}
              </ListItemButton>
            );
          })}
        </List>
      </Box>

      <Divider sx={{ borderColor: "rgba(255,255,255,0.12)" }} />
      <Stack alignItems="center" direction="row" gap={1.5} sx={{ p: 1.5 }}>
        <Avatar sx={{ height: 32, width: 32 }} src={user?.image ?? undefined}>
          {(user?.name ?? "A").slice(0, 1).toUpperCase()}
        </Avatar>
        {collapsed ? null : (
          <Stack flex={1} minWidth={0}>
            <Typography fontWeight={600} noWrap variant="body2">
              {user?.name ?? "User"}
            </Typography>
            <Typography color="rgba(255,255,255,0.7)" noWrap variant="body2">
              {user?.email ?? ""}
            </Typography>
          </Stack>
        )}
        <Tooltip title="Logout">
          <IconButton color="inherit" onClick={() => signOut({ redirect: true, callbackUrl: "/login" })} size="small">
            <Box component="span" sx={{ fontSize: 18 }}>
              ⎋
            </Box>
          </IconButton>
        </Tooltip>
      </Stack>
    </Stack>
  );
}
