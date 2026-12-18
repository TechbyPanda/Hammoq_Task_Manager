# Route protection

Status: approved
Requested: 2026-11-29 · "protect pages so signed-out users are sent to sign-in"

## Goal
Only signed-in users can see or change tasks. Signed-out visitors are sent to sign-in and, after signing
in, land back on the page they asked for. Signed-in users can sign out from the task board.

## Acceptance criteria
- [x] Signed out, opening `/`, `/task/new`, `/task/:id` or `/task/:id/edit` redirects to
      `/auth/signin?next=<that path>`.
- [x] Signed out, any request to `/api/v1/task*` returns `401 { "message": "Not authenticated" }`.
- [x] Signed in, opening `/auth/signin` or `/auth/signup` redirects to `/`.
- [ ] Signing in from `/auth/signin?next=/task/123` lands on `/task/123`. A missing or unsafe `next`
      (`//evil.com`, `https://evil.com`, `/auth/signup`) lands on `/`.
- [ ] With an expired or tampered cookie, the next task request sends the user to
      `/auth/signin?next=<current page>`, the cookie is deleted, and there is no redirect loop.
- [ ] A wrong password on sign-in still shows "Invalid email or password" and does not redirect.
- [ ] "Sign out" on the task board ends on `/auth/signin`, deletes the cookie and cached task data; Back
      does not show tasks again.

## API contract
No new endpoints.
- All `/api/v1/task*` routes now require the `access_token` cookie.
  - No cookie → `401 { "message": "Not authenticated" }`.
  - Invalid/expired token → same `401`, and the response deletes the `access_token` cookie.
- Existing, now used by the web app: `POST /api/v1/auth/signout` → `204`, deletes the cookie.

## Data changes
None.

## Edge cases
- Expired/tampered cookie: the proxy lets the request through (it can't verify tokens); the API rejects it
  and deletes the cookie, so the following sign-in page is reachable (no loop).
- Open redirect: `next` is accepted only as a same-site path (starts with one `/`, not `//` or `/\`),
  and never an `/auth/*` path.
- Static files and Next internals (`/_next/*`, `favicon.ico`, files with an extension) are never redirected.
- Two tabs: signing out in one makes the other's next task request redirect to sign-in.

## Out of scope
- Per-user tasks (owner field, scoping queries): next feature. Tasks stay shared between users.
- HTTP integration tests with Supertest + test DB (new dependency): separate feature.
- Refresh tokens / short-lived access tokens.
- Cookie config for deploying web and API on different sites (the proxy can't see a cookie from another site).
- Sign-out anywhere except the task board; roles/permissions.

## Decisions
- The proxy only checks that the cookie **exists** (Next.js docs: proxy is for optimistic checks). The API
  is the authority.
- The API deletes an invalid cookie when rejecting it; this is what prevents the proxy ↔ sign-in loop.
- 401 handling lives in `lib/apiClient.ts`, the one place that knows HTTP errors. It does a full page
  navigation, which also drops all cached data. Auth endpoints (`/auth/*`) are excluded, so a wrong
  password is still a form error.
- The sign-in route file reads `searchParams` and passes `nextPath` down: reading the URL is a routing job,
  and it keeps `SigninPage` free of `useSearchParams`.
- Sign-up ignores `next` and goes to `/`.
- No new test dependencies: middleware, redirect helpers and the 401 rule are unit-tested; route wiring and
  UI are checked by hand (steps in each ticket).

## Open questions
None.

## Tickets

### T1 — Require sign-in on the task API
- **Status:** done
- **Skill:** node-ts
- **Depends on:** —
- **Goal:** Every `/api/v1/task*` request without a valid session gets `401`, and an invalid cookie is deleted.
- **Where:** `apps/backend/modules/tasks/task.routes.ts`, `apps/backend/middleware/requireAuth.ts`,
  `apps/backend/middleware/requireAuth.test.ts` (new), `apps/backend/modules/auth/auth.token.ts`,
  `apps/backend/modules/auth/auth.controller.ts`, `apps/backend/vitest.config.ts`.
- **Follow:** `requireAuth` usage in `modules/users/user.routes.ts`; apply it once with `router.use(requireAuth)`
  before the task routes.
- **Constraints:**
  - Move the "clear cookie" options (cookie options without `maxAge`) from `auth.controller.ts` `signOut`
    into `auth.token.ts` as one exported constant; use it in both `signOut` and `requireAuth`.
  - `requireAuth` deletes the cookie only when a token is present but invalid.
  - Tests set `JWT_SECRET` through `test.env` in `vitest.config.ts` (`auth.token.ts` throws without it).
- **Out of scope:** task ownership, other routes, error-shape changes, refactors elsewhere.
- **Done when:**
  - [x] Signed-out `/api/v1/task*` → `401 { "message": "Not authenticated" }`
        (`curl -i http://localhost:4000/api/v1/task`).
  - [x] Tests in `requireAuth.test.ts`: no cookie → `next` gets a 401 error and no cookie is cleared;
        invalid token → 401 and cookie cleared; valid token (from `signToken`) → `next()` with no error and
        `req.user.id` set.
  - [x] Sign-out still deletes the cookie (`POST /api/v1/auth/signout` → 204).
  - [x] Type-check, lint and tests pass.
- **Stop:** summarise the diff, mark this ticket done, and wait.

### T2 — Redirect pages with the proxy
- **Status:** done
- **Skill:** react-ts
- **Depends on:** —
- **Goal:** Signed-out visitors to any page are sent to sign-in with `next`; signed-in visitors to
  `/auth/*` are sent to `/`.
- **Where:** `apps/web/proxy.ts` (new), `apps/web/features/auth/auth.redirect.ts` (new),
  `apps/web/features/auth/auth.redirect.test.ts` (new), `apps/web/features/auth/auth.constants.ts`,
  `apps/web/constants/routes.ts`.
- **Follow:** `node_modules/next/dist/docs/01-app/01-getting-started/16-proxy.md` (Next 16 `proxy.ts`,
  `config.matcher`); pure functions + tests like `auth.validation.ts`.
- **Constraints:**
  - `auth.redirect.ts` exports pure `getSafeNextPath(next)` (→ safe path or `/`) and
    `getAuthRedirect({ pathname, search, hasSession })` (→ redirect URL or `null`). `proxy.ts` only reads
    the cookie and calls `getAuthRedirect`.
  - Add `AUTH_COOKIE_NAME = "access_token"` to `auth.constants.ts` and `ROUTES.signInWithNext(path)` to
    `routes.ts` (encodes `next`).
  - Matcher skips `/_next/*`, `favicon.ico` and paths with a file extension.
- **Out of scope:** verifying the token, sign-in page changes, the API client.
- **Done when:**
  - [x] Signed out, `/` and `/task/new` redirect to `/auth/signin?next=...`; signed in, `/auth/signin`
        redirects to `/` (check in the browser).
  - [x] Tests: `getAuthRedirect` for protected path signed out / signed in, auth path signed in / signed out,
        query string kept in `next`; `getSafeNextPath` for `/task/1`, missing, `//evil.com`,
        `https://evil.com`, `/\evil`, `/auth/signup`.
  - [x] Type-check, lint and tests pass.
- **Stop:** summarise the diff, mark this ticket done, and wait.

### T3 — Return to the requested page after sign-in
- **Status:** todo
- **Skill:** react-ts
- **Depends on:** T2
- **Goal:** After signing in, the user lands on the safe `next` path, or `/`.
- **Where:** `apps/web/app/auth/signin/page.tsx`,
  `apps/web/features/auth/components/SigninPage/SigninPage.tsx`.
- **Follow:** current `SigninPage` success flow (`router.replace`); Next 16 page props, where
  `searchParams` is a Promise the route awaits.
- **Constraints:** the route passes `nextPath` (already run through `getSafeNextPath`) as a prop; keep
  `router.replace`; the sign-up link and sign-up flow stay unchanged.
- **Out of scope:** sign-up redirect, form changes.
- **Done when:**
  - [ ] Signing in from `/auth/signin?next=/task/new` lands on `/task/new`; from `?next=//evil.com` lands on `/`.
  - [ ] Wrong password still shows the error without redirecting.
  - [ ] Type-check, lint and tests pass (redirect logic is covered by T2's tests).
- **Stop:** summarise the diff, mark this ticket done, and wait.

### T4 — Send users to sign-in when the session expires
- **Status:** todo
- **Skill:** react-ts
- **Depends on:** T1, T2
- **Goal:** A `401` from any non-auth API call takes the user to sign-in with `next` = current page.
- **Where:** `apps/web/lib/apiClient.ts`, `apps/web/lib/apiClient.test.ts` (new).
- **Follow:** the existing response interceptor in `apiClient.ts` (still reject with `ApiError` afterwards).
- **Constraints:** export a pure `shouldRedirectToSignIn(status, url)` (true only for `401` on a non-`/auth/`
  URL); the interceptor then calls `window.location.assign(ROUTES.signInWithNext(pathname + search))`.
- **Out of scope:** error-shape migration, retry logic, other status codes.
- **Done when:**
  - [ ] Edit the `access_token` cookie value in DevTools, reload `/` → lands on `/auth/signin?next=%2F`, the
        cookie is gone, and signing in returns to `/`.
  - [ ] Tests: `shouldRedirectToSignIn` → 401 on `/task` true; 401 on `/auth/signin` false; 500 on `/task` false.
  - [ ] Type-check, lint and tests pass.
- **Stop:** summarise the diff, mark this ticket done, and wait.

### T5 — Sign out from the task board
- **Status:** moved → built as T3 in [app-header.md](app-header.md) (sign out lives in the navbar). Kept for history.
- **Skill:** react-ts
- **Depends on:** T2
- **Goal:** A "Sign out" button in the task board header ends the session.
- **Where:** `apps/web/constants/api.ts`, `apps/web/features/auth/auth.service.ts`,
  `apps/web/features/auth/hooks/useAuthMutations.ts`, `apps/web/features/auth/auth.constants.ts`,
  `apps/web/features/auth/components/SignOutButton/SignOutButton.tsx` (new),
  `apps/web/features/tasks/components/TaskBoardPage/TaskBoardPage.tsx`.
- **Follow:** `signIn` / `useSignIn` / `SigninPage` (service → hook → component); reuse `Button` from
  `components/ui`.
- **Constraints:** on success, clear the React Query cache, then `router.replace(ROUTES.signIn)`; button
  disabled with "Signing out…" while pending; labels in `auth.constants.ts`; the board header shows both
  "Add new task" and "Sign out".
- **Out of scope:** sign-out elsewhere, a user menu, header redesign.
- **Done when:**
  - [ ] Clicking "Sign out" → `/auth/signin`, `access_token` cookie gone, Back to `/` redirects to sign-in.
  - [ ] Type-check, lint and tests pass.
- **Stop:** summarise the diff, mark this ticket done, and wait.

## Changelog
- 2026-11-29 — Spec created.
- 2026-11-29 — T5 moved to app-header.md T3: the user wants sign out in a new app navbar, not the board header.
