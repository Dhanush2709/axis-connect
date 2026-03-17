"use client";

import { LineChart } from "@mui/x-charts/LineChart";
import { ChartsReferenceLine } from "@mui/x-charts/ChartsReferenceLine";

import type { ResponseTimeData } from "../hooks/useAnalytics";

export interface VendorResponseTimeChartProps {
  data: ResponseTimeData[];
  height?: number;
}

export function VendorResponseTimeChart({ data, height = 320 }: VendorResponseTimeChartProps) {
  const x = data.map((d) => d.week);
  const target = data[0]?.target ?? 24;
  return (
    <LineChart
      height={height}
      xAxis={[{ data: x, scaleType: "point" }]}
      series={[{ data: data.map((d) => d.avgHours), label: "Avg response (hours)", color: "#1A237E" }]}
    >
      <ChartsReferenceLine y={target} label="Target 24h" lineStyle={{ stroke: "#C62828", strokeDasharray: "6 4" }} />
    </LineChart>
  );
}

