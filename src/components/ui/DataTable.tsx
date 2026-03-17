'use client';

import { Box, Typography } from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';

export interface DataTableProps<T extends { id: string | number }> {
  columns: GridColDef<T>[];
  rows: T[];
  loading?: boolean;
  emptyMessage?: string;
  onRowClick?: (row: T) => void;
}

export function DataTable<T extends { id: string | number }>({
  columns,
  rows,
  loading = false,
  emptyMessage = 'No records available yet.',
  onRowClick,
}: DataTableProps<T>) {
  if (!rows.length && !loading) {
    return (
      <Box sx={{ border: '1px dashed divider', borderRadius: 4, p: 4, textAlign: 'center' }}>
        <Typography color='text.secondary'>{emptyMessage}</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: 360, width: '100%' }}>
      <DataGrid
        autoHeight
        columns={columns as GridColDef[]}
        disableRowSelectionOnClick
        loading={loading}
        onRowClick={(params) => onRowClick?.(params.row as T)}
        rows={rows}
      />
    </Box>
  );
}
