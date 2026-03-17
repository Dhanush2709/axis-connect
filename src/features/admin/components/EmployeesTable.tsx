"use client";

import { useMemo, useState } from "react";

import AddIcon from "@mui/icons-material/Add";
import { Button, Stack, Typography } from "@mui/material";
import type { GridColDef } from "@mui/x-data-grid";
import { useQuery } from "@tanstack/react-query";

import { DataTable } from "@components/ui";
import { InviteEmployeeDialog } from "@features/employees";
import { createAxisTrpcClient } from "@lib/trpc/client";

type EmployeeRow = {
  id: string;
  name: string;
  email: string;
  isActive: boolean;
  title: string;
  department: string;
  createdAt: Date;
};

export function EmployeesTable() {
  const trpc = useMemo(() => createAxisTrpcClient(), []);
  const [inviteOpen, setInviteOpen] = useState(false);

  const employees = useQuery({
    queryKey: ["admin", "employees"],
    queryFn: () => trpc.admin.getEmployees.query(),
  });

  const columns = useMemo<GridColDef<EmployeeRow>[]>(
    () => [
      { field: "name", headerName: "Name", flex: 1, minWidth: 160 },
      { field: "email", headerName: "Email", flex: 1.2, minWidth: 220 },
      { field: "title", headerName: "Role", width: 160 },
      { field: "department", headerName: "Department", width: 160 },
      { field: "isActive", headerName: "Status", width: 120, valueGetter: (value) => (value ? "Active" : "Inactive") },
    ],
    [],
  );

  return (
    <Stack spacing={2}>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Typography variant="h3">Employees</Typography>
        <Button onClick={() => setInviteOpen(true)} startIcon={<AddIcon />}>
          Invite Employee
        </Button>
      </Stack>

      <DataTable columns={columns} loading={employees.isLoading} rows={(employees.data ?? []) as EmployeeRow[]} emptyMessage="No employees yet." />

      <InviteEmployeeDialog
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
      />
    </Stack>
  );
}

