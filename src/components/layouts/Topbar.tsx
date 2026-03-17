"use client";

import type { SyntheticEvent } from "react";

import { useContext, useMemo, useState } from "react";

import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import MenuIcon from "@mui/icons-material/Menu";
import SearchIcon from "@mui/icons-material/Search";
import { Autocomplete, Avatar, Box, IconButton, InputAdornment, Menu, MenuItem, Stack, TextField, Tooltip, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { useTheme as useNextThemes } from "next-themes";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";

import { NotificationBell, NotificationPopover } from "@features/notifications";
import { createAxisTrpcClient } from "@lib/trpc/client";
import { useUiStore } from "@store/uiStore";

import { DashboardTitleContext } from "./DashboardLayout";

type SearchOption =
  | { kind: "job"; id: string; label: string; href: string }
  | { kind: "customer"; id: string; label: string; href: string }
  | { kind: "vendor"; id: string; label: string; href: string };

export interface TopbarProps {
  showHamburger?: boolean;
  onToggleSidebar?: () => void;
}

export function Topbar({ showHamburger = false, onToggleSidebar }: TopbarProps) {
  const theme = useTheme();
  const nextThemes = useNextThemes();
  const mode = useUiStore((state) => state.mode);
  const toggleMode = useUiStore((state) => state.toggleMode);
  const titleContext = useContext(DashboardTitleContext);
  const session = useSession();
  const user = session.data?.user;

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [notifAnchorEl, setNotifAnchorEl] = useState<null | HTMLElement>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOptions, setSearchOptions] = useState<SearchOption[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);

  const trpc = useMemo(() => createAxisTrpcClient(), []);
  const pageTitle = titleContext?.title ?? "Dashboard";

  const runSearch = async (value: string) => {
    const trimmed = value.trim();

    if (!trimmed || !user) {
      setSearchOptions([]);
      return;
    }

    if (user.role !== "admin") {
      setSearchOptions([]);
      return;
    }

    setSearchLoading(true);
    try {
      const results = await trpc.admin.globalSearch.query({ query: trimmed });
      const mapped: SearchOption[] = [
        ...results.jobs.map((job) => ({ kind: "job" as const, id: job.id, label: job.title, href: `/admin/jobs/${job.id}` })),
        ...results.customers.map((customer) => ({ kind: "customer" as const, id: customer.id, label: customer.name, href: `/admin/customers/${customer.id}` })),
        ...results.vendors.map((vendor) => ({ kind: "vendor" as const, id: vendor.id, label: vendor.name, href: `/admin/vendors/${vendor.id}` })),
      ];
      setSearchOptions(mapped);
    } finally {
      setSearchLoading(false);
    }
  };

  const handleThemeToggle = () => {
    toggleMode();
    const nextMode = mode === "light" ? "dark" : "light";
    nextThemes.setTheme(nextMode);
  };

  const handleSelect = (_event: SyntheticEvent, option: SearchOption | null) => {
    if (!option) {
      return;
    }

    window.location.assign(option.href);
  };

  return (
    <Stack
      component="header"
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      spacing={2}
      sx={{
        height: 64,
        px: { xs: 2, md: 3 },
        borderBottom: "1px solid",
        borderColor: "divider",
        bgcolor: "background.paper",
        position: "sticky",
        top: 0,
        zIndex: theme.zIndex.appBar,
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1.5} minWidth={0}>
        {showHamburger ? (
          <IconButton onClick={onToggleSidebar} edge="start" aria-label="Open sidebar">
            <MenuIcon />
          </IconButton>
        ) : null}
        <Typography variant="h3" noWrap>
          {pageTitle}
        </Typography>
      </Stack>

      <Box sx={{ flex: 1, maxWidth: 560, display: { xs: "none", md: "block" } }}>
        <Autocomplete
          loading={searchLoading}
          onChange={handleSelect}
          options={searchOptions}
          getOptionLabel={(option) => option.label}
          filterOptions={(options) => options}
          renderInput={(params) => (
            <TextField
              {...params}
              placeholder="Search jobs, customers, vendors…"
              size="small"
              onChange={(event) => {
                const value = event.target.value;
                setSearchQuery(value);
                void runSearch(value);
              }}
              value={searchQuery}
              InputProps={{
                ...params.InputProps,
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
          )}
        />
      </Box>

      <Stack direction="row" alignItems="center" spacing={1}>
        <Tooltip title={mode === "light" ? "Switch to dark mode" : "Switch to light mode"}>
          <IconButton onClick={handleThemeToggle}>
            {mode === "light" ? <DarkModeOutlinedIcon /> : <LightModeOutlinedIcon />}
          </IconButton>
        </Tooltip>
        <NotificationBell onClick={(anchor) => setNotifAnchorEl(anchor)} />
        <NotificationPopover anchorEl={notifAnchorEl} onClose={() => setNotifAnchorEl(null)} />
        <IconButton onClick={(event) => setAnchorEl(event.currentTarget)} sx={{ p: 0.5 }}>
          <Avatar sx={{ height: 32, width: 32 }} src={user?.image ?? undefined}>
            {(user?.name ?? "A").slice(0, 1).toUpperCase()}
          </Avatar>
        </IconButton>
        <Menu anchorEl={anchorEl} onClose={() => setAnchorEl(null)} open={Boolean(anchorEl)}>
          <MenuItem component={Link} href="/admin" onClick={() => setAnchorEl(null)}>
            Profile
          </MenuItem>
          <MenuItem component={Link} href="/admin/settings" onClick={() => setAnchorEl(null)}>
            Settings
          </MenuItem>
          <MenuItem
            onClick={() => {
              setAnchorEl(null);
              void signOut({ redirect: true, callbackUrl: "/login" });
            }}
          >
            Logout
          </MenuItem>
        </Menu>
      </Stack>
    </Stack>
  );
}
