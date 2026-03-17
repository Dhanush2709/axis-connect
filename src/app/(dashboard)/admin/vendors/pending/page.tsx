"use client";

import { VendorsTable } from "@features/admin";

export default function AdminPendingVendorsPage() {
  return <VendorsTable defaultTab="pending" />;
}