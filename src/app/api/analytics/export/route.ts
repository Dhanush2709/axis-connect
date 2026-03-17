import { auth } from "@lib/auth/config";
import { db } from "@lib/db";

function toCsv(rows: Array<Record<string, unknown>>) {
  const headers = Array.from(
    rows.reduce((set, row) => {
      for (const k of Object.keys(row)) set.add(k);
      return set;
    }, new Set<string>()),
  );

  const escape = (value: unknown) => {
    const s = value == null ? "" : String(value);
    if (/[",\n]/.test(s)) return `"${s.replaceAll('"', '""')}"`;
    return s;
  };

  const lines = [headers.join(",")];
  for (const row of rows) {
    lines.push(headers.map((h) => escape(row[h])).join(","));
  }
  return lines.join("\n");
}

export async function GET(request: Request) {
  const session = await auth();
  if (session?.user?.role !== "admin") {
    return Response.json({ message: "Forbidden" }, { status: 403 });
  }

  const url = new URL(request.url);
  const from = new Date(url.searchParams.get("from") ?? "");
  const to = new Date(url.searchParams.get("to") ?? "");
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) {
    return Response.json({ message: "Invalid date range" }, { status: 400 });
  }

  const tx = await db.platformTransaction.findMany({
    where: { createdAt: { gte: from, lte: to } },
    orderBy: { createdAt: "asc" },
    include: { job: { select: { title: true, serviceType: true, status: true } }, vendor: { select: { email: true } } },
    take: 5000,
  });

  const rows = tx.map((t) => ({
    createdAt: t.createdAt.toISOString(),
    jobId: t.jobId,
    jobTitle: t.job.title,
    serviceType: t.job.serviceType,
    jobStatus: t.job.status,
    vendorId: t.vendorId,
    vendorEmail: t.vendor.email,
    jobValue: t.jobValue,
    feeAmount: t.feeAmount,
    status: t.status,
  }));

  const csv = toCsv(rows);
  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="axis-analytics-${from.toISOString().slice(0, 10)}_${to.toISOString().slice(0, 10)}.csv"`,
    },
  });
}

