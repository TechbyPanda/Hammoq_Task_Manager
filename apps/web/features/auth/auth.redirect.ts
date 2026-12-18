import { ROUTES } from "@/constants/routes";

// Any fixed origin works: it only lets `URL` resolve `next` so we can tell whether it stays on our site.
const PLACEHOLDER_ORIGIN = "http://localhost";

type AuthRedirectInput = {
  pathname: string;
  search: string;
  hasSession: boolean;
};

function isAuthPath(pathname: string): boolean {
  return pathname === "/auth" || pathname.startsWith("/auth/");
}

/** Returns `next` if it is a same-site, non-auth path; otherwise `/` (prevents open redirects). */
export function getSafeNextPath(next: string | null | undefined): string {
  // Only a single leading "/" is a same-site path; "//x" and "/\x" are read by browsers as another host.
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) {
    return ROUTES.home;
  }

  // URL parsing catches tricks the prefix check misses (e.g. "/\t/evil.com", which browsers turn into "//evil.com").
  let url: URL;
  try {
    url = new URL(next, PLACEHOLDER_ORIGIN);
  } catch {
    return ROUTES.home;
  }

  if (url.origin !== PLACEHOLDER_ORIGIN || isAuthPath(url.pathname)) {
    return ROUTES.home;
  }

  return `${url.pathname}${url.search}${url.hash}`;
}

/** Where the proxy should send this request, or `null` to let it through. Only checks that a session cookie exists. */
export function getAuthRedirect({ pathname, search, hasSession }: AuthRedirectInput): string | null {
  if (isAuthPath(pathname)) {
    return hasSession ? ROUTES.home : null;
  }

  return hasSession ? null : ROUTES.signInWithNext(`${pathname}${search}`);
}
