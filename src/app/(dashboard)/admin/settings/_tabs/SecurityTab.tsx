/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useMemo } from "react";

import LogoutIcon from "@mui/icons-material/Logout";
import { Box, Button, Card, CardContent, CardHeader, Stack, Typography } from "@mui/material";
import type { GridColDef } from "@mui/x-data-grid";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { DataTable } from "@components/ui";
import { createAxisTrpcClient } from "@lib/trpc/client";
import { useToast } from "@hooks/useToast";

export function SecurityTab() {
  const trpc = useMemo(() => createAxisTrpcClient(), []);
  const toast = useToast();
  const qc = useQueryClient();

  const sessions = useQuery({
    queryKey: ["admin", "sessions"],
    queryFn: () => trpc.admin.getActiveSessions.query(),
  });

  const forceLogout = useMutation({
    mutationFn: (sessionToken: string) => trpc.admin.forceLogout.mutate({ sessionToken }),
    onSuccess: async () => {
      toast.success("Session revoked.");
      await qc.invalidateQueries({ queryKey: ["admin", "sessions"] });
    },
  });

  const columns = useMemo<GridColDef[]>(
    () => [
      { field: "userName", headerName: "User", flex: 1, minWidth: 180 },
      { field: "userEmail", headerName: "Email", flex: 1, minWidth: 220 },
      { field: "role", headerName: "Role", width: 120 },
      { field: "expires", headerName: "Expires", width: 160, valueFormatter: (v: unknown) => new Date(v as Date).toLocaleString("en-IN") },
      {
        field: "__actions",
        headerName: "Actions",
        width: 160,
        sortable: false,
        renderCell: (params) => (
          <Button
            color="warning"
            size="small"
            startIcon={<LogoutIcon />}
            onClick={() => forceLogout.mutate(params.row.sessionToken)}
            variant="contained"
          >
            Force logout
          </Button>
        ),
      },
    ],
    [forceLogout],
  );

  const rows = (sessions.data ?? []).map((s: any) => ({ ...s, id: s.sessionToken }));

  return (
    <Card elevation={0} variant="outlined">
      <CardHeader title="Security" subheader="Sessions and safety controls" />
      <CardContent>
        <Stack spacing={2}>
          <Typography variant="subtitle1">Active sessions</Typography>
          <Box>
            <DataTable columns={columns as any} rows={rows} loading={sessions.isLoading} emptyMessage="No sessions found." />
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}