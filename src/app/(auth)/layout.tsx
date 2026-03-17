import { Box, Stack, Typography } from "@mui/material";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", lg: "420px 1fr" },
        minHeight: "100vh",
      }}
    >
      <Box
        sx={{
          background: "linear-gradient(160deg, #1A237E 0%, #111936 60%, #FF6F00 130%)",
          color: "common.white",
          display: { xs: "none", lg: "flex" },
          p: 6,
        }}
      >
        <Stack justifyContent="space-between" sx={{ width: "100%" }}>
          <Stack spacing={2}>
            <Typography variant="h1">Axis Connect</Typography>
            <Typography sx={{ maxWidth: 280 }}>
              A modern industrial marketplace connecting buyers, vendors, and operations teams on one workflow.
            </Typography>
          </Stack>
          <Typography color="rgba(255,255,255,0.72)" variant="body2">
            Procurement, vendor matching, quoting, and collaboration built for manufacturing teams.
          </Typography>
        </Stack>
      </Box>
      <Box alignItems="center" display="flex" justifyContent="center" px={{ xs: 2, md: 4 }} py={6}>
        <Box sx={{ maxWidth: 720, width: "100%" }}>{children}</Box>
      </Box>
    </Box>
  );
}