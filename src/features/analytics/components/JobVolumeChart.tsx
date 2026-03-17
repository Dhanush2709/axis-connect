"use client";

import { BarChart } from "@mui/x-charts/BarChart";

import type { JobVolumeData } from "../hooks/useAnalytics";

export interface JobVolumeChartProps {
  data: JobVolumeData[];
  height?: number;
}

export function JobVolumeChart({ data, height = 320 }: JobVolumeChartProps) {
  const x = data.map((d) => d.month);
  return (
    <BarChart
      height={height}
      xAxis={[{ data: x, scaleType: "band" }]}
      series={[
        { data: data.map((d) => d.confirmed), label: "Confirmed", stack: "jobs", color: "#1A237E" },
        { data: data.map((d) => d.inProgress), label: "In Progress", stack: "jobs", color: "#FF6F00" },
        { data: data.map((d) => d.delivered), label: "Delivered", stack: "jobs", color: "#2E7D32" },
        { data: data.map((d) => d.cancelled), label: "Cancelled", stack: "jobs", color: "#C62828" },
      ]}
    />
  );
}
