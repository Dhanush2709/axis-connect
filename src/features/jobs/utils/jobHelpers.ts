import type { JobStatus } from '../types/job.types';
import { formatCurrency } from "@/lib/utils/formatters";

export function formatBudgetLabel(min?: number | null, max?: number | null) {
  if (min == null && max == null) return "Open to quotes";
  if (min != null && max != null) return `${formatCurrency(min)} – ${formatCurrency(max)}`;
  const singleValue = min ?? max ?? 0;
  return `From ${formatCurrency(singleValue)}`;
}

export function getJobStatusLabel(status: JobStatus) {
  return status
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
