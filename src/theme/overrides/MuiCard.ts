import type { ThemeOptions } from "@mui/material/styles";

export function getMuiCardOverrides(): ThemeOptions["components"] {
  return {
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: "0px 10px 30px rgba(15, 23, 42, 0.08)",
          backgroundImage: "none",
        },
      },
    },
  };
}