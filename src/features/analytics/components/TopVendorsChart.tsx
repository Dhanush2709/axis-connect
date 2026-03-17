"use client";

import { BarChart } from "@mui/x-charts/BarChart";

import type { TopVendor } from "../hooks/useAnalytics";
import { formatAxisRupees } from "../utils/chartFormatters";

export interface TopVendorsChartProps {
  data: TopVendor[];
  height?: number;
}

export function TopVendorsChart({ data, height = 320 }: TopVendorsChartProps) {
  return (
    <BarChart
      height={height}
      layout="horizontal"
      yAxis={[{ data: data.map((d) => d.businessName), scaleType: "band" }]}
      xAxis={[{ valueFormatter: (v: number) => String(v) }]}
      series={[
        {
          data: data.map((d) => d.completedJobs),
          label: "Completed Jobs",
          valueFormatter: (v: number | null, { dataIndex }: { dataIndex: number }) => {
            const value = v ?? 0;
            const row = data[dataIndex];
            return `${value} jobs · ${row?.avgRating.toFixed(1)}★ · ${formatAxisRupees(row?.totalRevenue ?? 0)}`;
          },
          color: "#1A237E",
        },
      ]}
    />
  );
}
