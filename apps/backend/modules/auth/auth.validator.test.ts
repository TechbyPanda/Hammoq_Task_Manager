import { describe, expect, it } from "vitest";
import { signInSchema } from "./auth.validator.js";

describe("signInSchema", () => {
  it("accepts a valid email and password, normalising the email", () => {
    const result = signInSchema.safeParse({ email: "  Jane@Example.COM ", password: "secret" });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({ email: "jane@example.com", password: "secret" });
  });

  it("rejects unknown keys so extra fields can't reach the service", () => {
    const result = signInSchema.safeParse({
      email: "jane@example.com",
      password: "secret",
      isAdmin: true,
    });

    expect(result.success).toBe(false);
  });

  it("rejects an empty password", () => {
    const result = signInSchema.safeParse({ email: "jane@example.com", password: "" });

    expect(result.success).toBe(false);
  });

  it("rejects an invalid email", () => {
    const result = signInSchema.safeParse({ email: "not-an-email", password: "secret" });

    expect(result.success).toBe(false);
  });
});
