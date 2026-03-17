import { describe, expect, it } from "vitest";

import { formatCurrency } from "@lib/utils/formatters";

describe("formatCurrency", () => {
  it("formats rupee amounts", () => {
    expect(formatCurrency(1000)).toContain("1,000");
  });
});