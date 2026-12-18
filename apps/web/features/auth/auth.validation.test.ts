import { describe, expect, it } from "vitest";
import { SIGN_IN_MESSAGES } from "./auth.constants";
import { hasFieldErrors, toFieldErrorMap, validateSignIn } from "./auth.validation";

describe("validateSignIn", () => {
  it("returns no errors for a valid email and password", () => {
    const errors = validateSignIn({ email: "jane@example.com", password: "secret" });

    expect(hasFieldErrors(errors)).toBe(false);
  });

  it("flags an empty form on both fields", () => {
    const errors = validateSignIn({ email: "", password: "" });

    expect(errors).toEqual({
      email: SIGN_IN_MESSAGES.emailInvalid,
      password: SIGN_IN_MESSAGES.passwordRequired,
    });
  });

  it("accepts an email with surrounding spaces", () => {
    const errors = validateSignIn({ email: "  jane@example.com  ", password: "secret" });

    expect(errors.email).toBeUndefined();
  });

  it("does not apply sign-up length rules to the password", () => {
    const errors = validateSignIn({ email: "jane@example.com", password: "short" });

    expect(errors.password).toBeUndefined();
  });
});

describe("toFieldErrorMap", () => {
  it("turns the API's error list into a lookup by field", () => {
    const map = toFieldErrorMap([
      { field: "email", message: "Invalid email" },
      { field: "password", message: "Required" },
    ]);

    expect(map).toEqual({ email: "Invalid email", password: "Required" });
  });
});
