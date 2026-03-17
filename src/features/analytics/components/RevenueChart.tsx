"use client";

import { LineChart } from "@mui/x-charts/LineChart";

import type { RevenueChartData } from "../hooks/useAnalytics";
import { formatAxisRupees } from "../utils/chartFormatters";

export interface RevenueChartProps {
  data: RevenueChartData[];
  height?: number;
}

export function RevenueChart({ data, height = 320 }: RevenueChartProps) {
  const x = data.map((d) => d.month);
  const jobValue = data.map((d) => d.jobValue);
  const platformFee = data.map((d) => d.platformFee);

  return (
    <LineChart
      height={height}
      series={[
        { data: jobValue, label: "Job Value", color: "#1A237E" },
        { data: platformFee, label: "Platform Fee", color: "#FF6F00" },
      ]}
      xAxis={[{ data: x, scaleType: "point" }]}
      yAxis={[{ valueFormatter: (v: number) => formatAxisRupees(v) }]}
    />
  );
}
