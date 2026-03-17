'use client';

import { useMemo, useState } from "react";

import {
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import { formatCurrency } from "@/lib/utils/formatters";

import type { JobQuoteRow } from "../types/job.types";

export interface QuoteCompareTableProps {
  rows: JobQuoteRow[];
  onAcceptQuote?: (quoteId: string) => void;
}

type SortKey = "price" | "turnaroundDays" | "rating";

export function QuoteCompareTable({ rows, onAcceptQuote }: QuoteCompareTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("price");

  const { lowestPriceId, fastestId } = useMemo(() => {
    const lowest = [...rows].sort((a, b) => a.price - b.price)[0]?.id ?? null;
    const fastest = [...rows].sort((a, b) => a.turnaroundDays - b.turnaroundDays)[0]?.id ?? null;
    return { lowestPriceId: lowest, fastestId: fastest };
  }, [rows]);

  const sorted = useMemo(() => {
    const copy = [...rows];
    if (sortKey === "price") copy.sort((a, b) => a.price - b.price);
    if (sortKey === "turnaroundDays") copy.sort((a, b) => a.turnaroundDays - b.turnaroundDays);
    if (sortKey === "rating") copy.sort((a, b) => b.rating - a.rating);
    return copy;
  }, [rows, sortKey]);

  if (!rows.length) {
    return <Typography color='text.secondary'>No quotes have been collected yet.</Typography>;
  }

  return (
    <Table>
      <TableHead>
        <TableRow>
          <TableCell>Vendor</TableCell>
          <TableCell onClick={() => setSortKey("price")} sx={{ cursor: "pointer" }}>
            Price
          </TableCell>
          <TableCell onClick={() => setSortKey("turnaroundDays")} sx={{ cursor: "pointer" }}>
            Turnaround
          </TableCell>
          <TableCell onClick={() => setSortKey("rating")} sx={{ cursor: "pointer" }}>
            Rating
          </TableCell>
          <TableCell>Notes</TableCell>
          <TableCell align='right'>Action</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {sorted.map((row) => {
          const borderColor =
            row.id === lowestPriceId ? "success.main" : row.id === fastestId ? "info.main" : "transparent";

          return (
            <TableRow key={row.id} sx={{ borderLeft: 4, borderLeftColor: borderColor }}>
              <TableCell>{row.vendorLabel}</TableCell>
              <TableCell>{formatCurrency(row.price)}</TableCell>
              <TableCell>{row.turnaroundDays} days</TableCell>
              <TableCell>{row.rating.toFixed(1)}</TableCell>
              <TableCell sx={{ maxWidth: 320 }}>
                {row.notes ? (
                  <Tooltip title={row.notes}>
                    <Typography noWrap variant='body2'>
                      {row.notes}
                    </Typography>
                  </Tooltip>
                ) : (
                  <Typography color='text.secondary' variant='body2'>
                    —
                  </Typography>
                )}
              </TableCell>
              <TableCell align='right'>
                <Button
                  color='secondary'
                  disabled={row.isAccepted}
                  onClick={() => onAcceptQuote?.(row.id)}
                  variant='contained'
                >
                  {row.isAccepted ? "Accepted" : "Accept Quote"}
                </Button>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
