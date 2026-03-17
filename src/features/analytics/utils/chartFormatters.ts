import { format } from "date-fns";

export function formatRupees(value: number): string {
  const abs = Math.abs(value);
  if (abs < 1000) return `₹${Math.round(value)}`;
  if (abs < 100000) return `₹${(value / 1000).toFixed(1)}K`;
  if (abs < 10000000) return `₹${(value / 100000).toFixed(1)}L`;
  return `₹${(value / 10000000).toFixed(1)}Cr`;
}

export function formatAxisRupees(value: number): string {
  const abs = Math.abs(value);
  if (abs < 1000) return `₹${Math.round(value)}`;
  if (abs < 100000) return `${(value / 1000).toFixed(0)}K`;
  if (abs < 10000000) return `${(value / 100000).toFixed(0)}L`;
  return `${(value / 10000000).toFixed(1)}Cr`;
}

export function formatDateMonth(date: Date): string {
  return format(date, "MMM ''yy");
}

export function formatDateWeek(date: Date): string {
  return `W${format(date, "II")} ${format(date, "MMM")}`;
}

export function getServiceColor(serviceType: string): string {
  // stable hash → hue
  let hash = 0;
  for (let i = 0; i < serviceType.length; i++) hash = (hash * 31 + serviceType.charCodeAt(i)) >>> 0;
  const hue = hash % 360;
  return `hsl(${hue} 70% 45%)`;
}

export function getTrendArrow(current: number, previous: number) {
  const pct = previous === 0 ? (current === 0 ? 0 : 100) : ((current - previous) / previous) * 100;
  const direction: "up" | "down" | "flat" = pct > 0.5 ? "up" : pct < -0.5 ? "down" : "flat";
  const color = direction === "up" ? "success.main" : direction === "down" ? "error.main" : "text.secondary";
  return { direction, pct: Math.round(pct * 10) / 10, color };
}
