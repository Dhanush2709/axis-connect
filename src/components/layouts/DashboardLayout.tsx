"use client";

import type { PropsWithChildren } from "react";

import { createContext, useMemo, useState } from "react";

import { Box, Drawer, useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { usePathname } from "next/navigation";

import { Sidebar, type NavItem } from "./Sidebar";
import { Topbar } from "./Topbar";

type DashboardTitleContextValue = {
  title: string;
  setTitle: (title: string) => void;
};

export const DashboardTitleContext = createContext<DashboardTitleContextValue | null>(null);

export interface DashboardLayoutProps extends PropsWithChildren {
  navItems: NavItem[];
}

export function DashboardLayout({ children, navItems }: DashboardLayoutProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [overrideTitle, setOverrideTitle] = useState<string | null>(null);

  const activeTitle =
    navItems.find((item) => pathname === item.href || pathname.startsWith(item.href + "/"))?.label ?? "Dashboard";

  const title = overrideTitle ?? activeTitle;

  const contextValue = useMemo(() => ({ title, setTitle: setOverrideTitle }), [title]);

  const sidebar = (
    <Sidebar
      activeHref={pathname}
      collapsed={isMobile}
      items={navItems}
      onNavigate={() => setMobileOpen(false)}
    />
  );

  return (
    <DashboardTitleContext.Provider value={contextValue}>
      <Box sx={{ display: "flex", minHeight: "100vh", width: "100%" }}>
        {isMobile ? (
          <Drawer
            ModalProps={{ keepMounted: true }}
            onClose={() => setMobileOpen(false)}
            open={mobileOpen}
            variant="temporary"
            PaperProps={{ sx: { border: 0 } }}
          >
            {sidebar}
          </Drawer>
        ) : (
          <Drawer open variant="permanent" PaperProps={{ sx: { border: 0, position: "relative" } }}>
            {sidebar}
          </Drawer>
        )}

        <Box sx={{ display: "flex", flex: 1, flexDirection: "column", minWidth: 0 }}>
          <Topbar onToggleSidebar={() => setMobileOpen((current) => !current)} showHamburger={isMobile} />
          <Box component="main" sx={{ flex: 1, p: { xs: 2, md: 3 } }}>
            {children}
          </Box>
        </Box>
      </Box>
    </DashboardTitleContext.Provider>
  );
}
