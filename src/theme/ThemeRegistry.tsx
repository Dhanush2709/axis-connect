"use client";

import { PropsWithChildren, useEffect, useMemo } from "react";

import { CssBaseline, ThemeProvider } from "@mui/material";
import { Inter } from "next/font/google";
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";

import { useUiStore } from "@store/uiStore";

import { buildAppTheme } from "./index";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

function MuiThemeBridge({ children }: PropsWithChildren) {
  const { theme, setTheme } = useTheme();
  const mode = useUiStore((state) => state.mode);
  const setMode = useUiStore((state) => state.setMode);
  const muiTheme = useMemo(() => buildAppTheme(mode), [mode]);

  useEffect(() => {
    if (theme === "light" || theme === "dark") {
      setMode(theme);
    }
  }, [setMode, theme]);

  useEffect(() => {
    if (theme !== mode) {
      setTheme(mode);
    }
  }, [mode, setTheme, theme]);

  return (
    <div className={inter.variable}>
      <ThemeProvider theme={muiTheme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </div>
  );
}

export function ThemeRegistry({ children }: PropsWithChildren) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="light" enableSystem={false} storageKey="axis-connect-theme">
      <MuiThemeBridge>{children}</MuiThemeBridge>
    </NextThemesProvider>
  );
}