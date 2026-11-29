import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { AUTH_COOKIE_NAME } from "@/features/auth/auth.constants";
import { getAuthRedirect } from "@/features/auth/auth.redirect";

// Optimistic check only: the cookie is httpOnly and signed by the API, which stays the authority.
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const redirect = getAuthRedirect({
    pathname,
    search,
    hasSession: request.cookies.has(AUTH_COOKIE_NAME),
  });

  return redirect ? NextResponse.redirect(new URL(redirect, request.url)) : NextResponse.next();
}

export const config = {
  // Skip Next internals, favicon.ico and any path with a file extension (public assets).
  matcher: ["/((?!_next/|favicon\\.ico|.*\\..*).*)"],
};
