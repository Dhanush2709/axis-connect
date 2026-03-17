import type { ThemeOptions } from "@mui/material/styles";

export function getMuiButtonOverrides(): ThemeOptions["components"] {
  return {
    MuiButton: {
      defaultProps: {
        variant: "contained",
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 600,
          textTransform: "none",
        },
      },
    },
  };
}