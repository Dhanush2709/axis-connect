"use client";

import Link from "next/link";

import { useRouter } from "next/navigation";
import { useState } from "react";

import SearchIcon from "@mui/icons-material/Search";
import { Button, InputAdornment, Stack, TextField, Typography } from "@mui/material";

export default function NotFound() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  return (
    <Stack alignItems="center" justifyContent="center" spacing={2} sx={{ minHeight: "100vh", px: 3, textAlign: "center" }}>
      <Typography variant="h2">Axis Connect</Typography>
      <Typography variant="h3">Page not found</Typography>
      <Typography color="text.secondary" sx={{ maxWidth: 520 }}>
        The resource you requested does not exist or you do not have access to it.
      </Typography>
      <TextField
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search dashboards… (e.g. /admin/jobs)"
        sx={{ width: "min(520px, 100%)" }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon fontSize="small" />
            </InputAdornment>
          ),
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && query.trim()) router.push(query.trim());
        }}
      />
      <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
        <Button component={Link} href="/login" variant="contained">
          Go to login
        </Button>
        <Button component={Link} href="/" variant="outlined">
          Go home
        </Button>
      </Stack>
    </Stack>
  );
}