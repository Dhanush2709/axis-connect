"use client";

import { Box, Typography } from "@mui/material";
import { PieChart } from "@mui/x-charts/PieChart";

import type { ServiceDistribution } from "../hooks/useAnalytics";
import { getServiceColor } from "../utils/chartFormatters";

export interface ServicePieChartProps {
  data: ServiceDistribution[];
  height?: number;
}

export function ServicePieChart({ data, height = 320 }: ServicePieChartProps) {
  const total = data.reduce((sum, d) => sum + d.count, 0);

  return (
    <Box sx={{ position: "relative" }}>
      <PieChart
        height={height}
        series={[
          {
            innerRadius: 70,
            data: data.map((d) => ({
              id: d.serviceType,
              label: d.serviceType.replaceAll("_", " "),
              value: d.count,
              color: getServiceColor(d.serviceType),
            })),
          },
        ]}
        slotProps={{ legend: { direction: "horizontal", position: { vertical: "bottom", horizontal: "center" } } }}
      />
      <Box sx={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -60%)", textAlign: "center" }}>
        <Typography variant="subtitle2">Total</Typography>
        <Typography fontWeight={800} variant="h6">
          {total}
        </Typography>
        <Typography color="text.secondary" variant="caption">
          jobs
        </Typography>
      </Box>
    </Box>
  );
}
