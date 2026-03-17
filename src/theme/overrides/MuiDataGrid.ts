import { alpha, type ThemeOptions } from "@mui/material/styles";

export function getMuiDataGridOverrides(): ThemeOptions["components"] {
  return {
    MuiDataGrid: {
      styleOverrides: {
        root: {
          border: 0,
          borderRadius: 12,
        },
        columnHeaders: {
          backgroundColor: "#000051",
          color: "#ffffff",
        },
        cell: {
          "&:focus, &:focus-within": {
            outline: "none",
          },
        },
        columnHeader: {
          "&:focus, &:focus-within": {
            outline: "none",
          },
        },
        row: {
          "&:hover": {
            backgroundColor: alpha("#534BAE", 0.08),
          },
        },
      },
    },
  } as ThemeOptions["components"];
}