"use client";

import { LineChart } from "@mui/x-charts/LineChart";

import type { CustomerGrowth } from "../hooks/useAnalytics";

export interface CustomerGrowthChartProps {
  data: CustomerGrowth[];
  height?: number;
}

export function CustomerGrowthChart({ data, height = 320 }: CustomerGrowthChartProps) {
  const x = data.map((d) => d.month);
  return (
    <LineChart
      height={height}
      xAxis={[{ data: x, scaleType: "point" }]}
      series={[
        { data: data.map((d) => d.newCustomers), label: "New", area: true, color: "#1A237E" },
        { data: data.map((d) => d.cumulative), label: "Cumulative", color: "#FF6F00" },
      ]}
    />
  );
}
