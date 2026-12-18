import { describe, expect, it } from "vitest";
import { getAuthRedirect, getSafeNextPath } from "./auth.redirect";

describe("getAuthRedirect", () => {
  it("sends a signed-out visitor on a protected page to sign-in with next", () => {
    const redirect = getAuthRedirect({ pathname: "/task/new", search: "", hasSession: false });

    expect(redirect).toBe("/auth/signin?next=%2Ftask%2Fnew");
  });

  it("lets a signed-in visitor through to a protected page", () => {
    const redirect = getAuthRedirect({ pathname: "/", search: "", hasSession: true });

    expect(redirect).toBeNull();
  });

  it("sends a signed-in visitor on an auth page to the home page", () => {
    const redirect = getAuthRedirect({ pathname: "/auth/signin", search: "", hasSession: true });

    expect(redirect).toBe("/");
  });

  it("lets a signed-out visitor through to an auth page", () => {
    const redirect = getAuthRedirect({ pathname: "/auth/signup", search: "", hasSession: false });

    expect(redirect).toBeNull();
  });

  it("keeps the query string in next", () => {
    const redirect = getAuthRedirect({ pathname: "/task/1/edit", search: "?tab=notes", hasSession: false });

    expect(redirect).toBe("/auth/signin?next=%2Ftask%2F1%2Fedit%3Ftab%3Dnotes");
  });
});

describe("getSafeNextPath", () => {
  it("keeps a same-site path", () => {
    expect(getSafeNextPath("/task/1")).toBe("/task/1");
  });

  it("keeps the query string of a same-site path", () => {
    expect(getSafeNextPath("/task/1?tab=notes")).toBe("/task/1?tab=notes");
  });

  it.each([
    ["missing", undefined],
    ["empty", ""],
    ["protocol-relative", "//evil.com"],
    ["absolute URL", "https://evil.com"],
    ["backslash host", "/\\evil"],
    ["tab-smuggled host", "/\t/evil.com"],
    ["auth page", "/auth/signup"],
    ["relative path", "task/1"],
  ])("falls back to / for a %s next", (_label, next) => {
    expect(getSafeNextPath(next)).toBe("/");
  });
});
