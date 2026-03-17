import { describe, expect, it } from "vitest";

import { filterMessageContent } from "@features/messaging/utils/messageFilter";

describe("stripContactDetails", () => {
  it("masks contact data", () => {
    const result = filterMessageContent("email me at test@example.com or call +91 99999 99999");
    expect(result.filtered).not.toContain("test@example.com");
    expect(result.wasFiltered).toBe(true);
  });
});