import { describe, expect, it } from "vitest";

import { LoginSchema } from "@lib/validations/auth.schema";

describe("auth router", () => {
  it("accepts a valid login payload shape", () => {
    const parsed = LoginSchema.safeParse({
      email: "user@axis-connect.local",
      password: "Password123!",
    });

    expect(parsed.success).toBe(true);
  });
});