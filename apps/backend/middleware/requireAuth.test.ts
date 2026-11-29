import type { NextFunction, Request, Response } from "express";
import { describe, expect, it, vi } from "vitest";
import { AppError } from "../errors/AppError.js";
import {
  AUTH_COOKIE_CLEAR_OPTIONS,
  AUTH_COOKIE_NAME,
  signToken,
} from "../modules/auth/auth.token.js";
import { requireAuth } from "./requireAuth.js";

const run = (cookies: Record<string, string>) => {
  const req = { cookies } as Request;
  const res = { clearCookie: vi.fn() };
  const next = vi.fn<(error?: unknown) => void>();

  requireAuth(req, res as unknown as Response, next as NextFunction);

  return { req, res, next };
};

describe("requireAuth", () => {
  it("rejects a request without a cookie and clears nothing", () => {
    const { res, next } = run({});

    const error = next.mock.calls[0]?.[0];
    expect(error).toBeInstanceOf(AppError);
    expect(error).toMatchObject({ status: 401, message: "Not authenticated" });
    expect(res.clearCookie).not.toHaveBeenCalled();
  });

  it("rejects an invalid token and clears the cookie", () => {
    const { res, next } = run({ [AUTH_COOKIE_NAME]: "tampered.token.value" });

    expect(next.mock.calls[0]?.[0]).toMatchObject({ status: 401 });
    expect(res.clearCookie).toHaveBeenCalledWith(AUTH_COOKIE_NAME, AUTH_COOKIE_CLEAR_OPTIONS);
  });

  it("accepts a valid token and sets req.user from it", () => {
    const { req, res, next } = run({ [AUTH_COOKIE_NAME]: signToken("user-123") });

    expect(next).toHaveBeenCalledWith();
    expect(req.user).toEqual({ id: "user-123" });
    expect(res.clearCookie).not.toHaveBeenCalled();
  });
});
