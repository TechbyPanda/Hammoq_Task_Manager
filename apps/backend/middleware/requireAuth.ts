import type { RequestHandler } from "express";
import { AppError } from "../errors/AppError.js";
import {
  AUTH_COOKIE_CLEAR_OPTIONS,
  AUTH_COOKIE_NAME,
  verifyToken,
} from "../modules/auth/auth.token.js";

// Identity comes only from the verified token, never from the request body.
export const requireAuth: RequestHandler = (req, res, next) => {
  const token: string | undefined = req.cookies?.[AUTH_COOKIE_NAME];
  const userId = token ? verifyToken(token) : null;

  if (!userId) {
    // Delete a bad cookie so the web proxy stops treating the visitor as signed in (no redirect loop).
    if (token) res.clearCookie(AUTH_COOKIE_NAME, AUTH_COOKIE_CLEAR_OPTIONS);
    next(new AppError("Not authenticated", 401));
    return;
  }

  req.user = { id: userId };
  next();
};
