import { createTheme, responsiveFontSizes, type PaletteMode, type ThemeOptions } from "@mui/material/styles";

import { getMuiButtonOverrides } from "./overrides/MuiButton";
import { getMuiCardOverrides } from "./overrides/MuiCard";
import { getMuiDataGridOverrides } from "./overrides/MuiDataGrid";

function buildThemeOptions(mode: PaletteMode): ThemeOptions {
  const isDark = mode === "dark";

  return {
    palette: {
      mode,
      primary: {
        main: "#1A237E",
        light: "#534BAE",
        dark: "#000051",
      },
      secondary: {
        main: "#FF6F00",
        light: "#FFA000",
        dark: "#C43E00",
      },
      background: {
        default: isDark ? "#0A0E27" : "#F5F7FA",
        paper: isDark ? "#111936" : "#FFFFFF",
      },
    },
    shape: {
      borderRadius: 12,
    },
    typography: {
      fontFamily: "var(--font-inter), Inter, system-ui, sans-serif",
      h1: {
        fontSize: "2rem",
        fontWeight: 700,
        lineHeight: 1.3,
      },
      h2: {
        fontSize: "1.5rem",
        fontWeight: 600,
        lineHeight: 1.35,
      },
      h3: {
        fontSize: "1.25rem",
        fontWeight: 600,
        lineHeight: 1.4,
      },
      body1: {
        fontSize: "0.9375rem",
        fontWeight: 400,
        lineHeight: 1.6,
      },
      body2: {
        fontSize: "0.875rem",
        fontWeight: 400,
        lineHeight: 1.55,
      },
      button: {
        fontWeight: 600,
        textTransform: "none",
      },
    },
    components: {
      ...getMuiButtonOverrides(),
      ...getMuiCardOverrides(),
      ...getMuiDataGridOverrides(),
    },
  };
}

export function buildAppTheme(mode: PaletteMode = "light") {
  return responsiveFontSizes(createTheme(buildThemeOptions(mode)));
}