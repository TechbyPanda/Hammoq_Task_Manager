# App header (logo, signed-in user, sign out)

Status: draft
Requested: 2026-11-29 · "there is no way to know whether the user is logged in or not, and we are not
showing the user email at the top as well" + "the logo part is missing. We don't have a header itself."

## Goal
Every signed-in page has a top navbar with the app logo, the signed-in user's email and a Sign out button,
so the user always knows they are signed in, and as whom.

## Acceptance criteria
- [ ] Signed in, `/`, `/task/new`, `/task/:id` and `/task/:id/edit` all show the same top bar: logo
      "Task Manager" on the left, the user's email and a "Sign out" button on the right.
- [ ] Clicking the logo goes to `/` (the task board).
- [ ] The email is the one returned by `GET /api/v1/users/me` for the current cookie, not something stored in
      the browser.
- [ ] While the user is loading, a grey placeholder takes the email's place (the bar does not jump).
- [ ] If loading the user fails with anything but 401, the email is left out and Sign out still works.
- [ ] A long email is cut off with "…" and the full email shows on hover (`title`); the page never scrolls
      sideways at 360px.
- [ ] `/auth/signin` and `/auth/signup` do **not** show the bar.
- [ ] "Sign out" → `/auth/signin`, the `access_token` cookie is gone, cached data is cleared, and Back to `/`
      redirects to sign-in. While it runs, the button reads "Signing out…" and is disabled.
- [ ] Signing out, then signing in as a different user shows the new user's email (no stale cache).

## API contract
No new endpoints. Uses what already exists:
- `GET /api/v1/users/me` (cookie required)
  - `200` → `{ _id, name, email, createdAt, updatedAt }` (the web `User` type)
  - `401 { "message": "Not authenticated" }` → handled by route-protection T4 (redirect to sign-in)
  - `404 { "message": "User not found" }` (user was deleted) → treated like any other error: no email
- `POST /api/v1/auth/signout` → `204`, deletes the cookie.

## Screens

### Screen: App header (all signed-in pages)
- **Purpose:** always show who is signed in and give one way out.
- **Primary action:** Sign out · **Secondary:** logo → home
- **Data (priority order):** user email (plain text, truncated)
- **States:** loading: grey rounded placeholder ~160px wide · error: email hidden, Sign out shown ·
  signing out: button disabled, "Signing out…" · signed out: never rendered (the proxy redirects)
- **Responsive:** the bar stays one row; below 600px the email's max width shrinks (≈ 40vw) and the
  "Task Manager" text is kept; side padding matches the page (24px desktop, 16px phone).
- **Wireframe:**
  ```
  ┌──────────────────────────────────────────────────────────────────────┐
  │ [✓] Task Manager                     palash@example.com  [Sign out] │  ← white, 1px bottom border, 64px
  └──────────────────────────────────────────────────────────────────────┘
     Workspace
     Tasks                                              [Add new task]    ← existing TaskBoardHeader, unchanged
     ...

  Loading:  [✓] Task Manager                     ▒▒▒▒▒▒▒▒▒▒▒▒  [Sign out]
  Error:    [✓] Task Manager                                   [Sign out]
  Phone:    [✓] Task Manager        palash.sharma@ex…  [Sign out]
  ```

## Data changes
None.

## Edge cases
- Expired/tampered cookie: `/users/me` returns 401 → route-protection T4 redirects. Until T4 is built, the
  header simply shows no email (the error state).
- Two tabs: signing out in one; the other keeps showing the email until its next request gets a 401.
- The user is deleted while signed in: `/users/me` → 404 → error state (no email).
- Very long email: CSS truncation only; never wraps the bar onto two lines.

## Out of scope
- A user menu/dropdown, profile page, editing name/email (`PATCH /users/me` stays unused).
- Avatar / initials, showing the user's name.
- Navigation links in the bar (there's only one section today).
- A designed logo image: a text wordmark with a small CSS check-mark tile for now, so swapping in a real
  logo later only changes `AppLogo`.
- Dark mode, sticky header, the header on auth pages or a 404 page.
- Component/hook tests that need `@testing-library/*`, `jsdom` or `msw` (new dependencies; ask first).

## Decisions
- **Route group** `app/(app)/` with its own `layout.tsx` wraps only the signed-in pages (URLs don't
  change). This keeps the bar off the auth pages without checking the pathname in code.
- The header is layout, not a feature: `components/layout/AppHeader/`. The user parts (email, sign out)
  belong to auth: `features/auth/components/CurrentUserEmail` and `SignOutButton`, passed into the header
  as props/children so `components/layout` doesn't import from `features/`.
- The email comes from `useCurrentUser()` (React Query, key `QUERY_KEYS.currentUser`), not from the sign-in
  response stored in state: it survives reloads and can't drift from the cookie.
- Sign out clears the whole React Query cache (`queryClient.clear()`), then `router.replace(ROUTES.signIn)`,
  so the next user never sees the previous user's email or tasks.
- route-protection **T5 moves here as T3** (sign out in the navbar instead of the board header); the board
  header keeps only "Add new task".
- Look: styled only with the tokens from [design-tokens.md](design-tokens.md) (no hex or px literals);
  bar height `--header-height`, inner width `--page-width-wide` with `--page-gutter`, so it lines up with
  the board. Logo tile uses `--color-primary`.
- Tests stay within current dev deps (Vitest, node env): service functions are tested with the
  `apiClient` module mocked (`vi.mock`); UI is checked in the browser (steps in each ticket).

## Open questions
- Your answer mentioned "we don't have any address as well". I read that as "the email address isn't shown
  anywhere", which this spec covers. If you meant **avatar**, say so and I'll add an initials circle to T2.

## Tickets

### T1 — App header shell with logo
- **Status:** todo
- **Skill:** react-ts
- **Read:** react-ts/ui.md
- **Depends on:** design-tokens T1
- **Goal:** All signed-in pages show a top bar with a logo linking to `/`; auth pages don't.
- **Where:** `apps/web/app/(app)/layout.tsx` (new); move `apps/web/app/page.tsx` and `apps/web/app/task/`
  into `apps/web/app/(app)/` with `git mv` (contents unchanged);
  `apps/web/components/layout/AppHeader/AppHeader.tsx` + `AppHeader.module.css` (new);
  `apps/web/components/layout/AppLogo/AppLogo.tsx` + `AppLogo.module.css` (new).
- **Follow:** `app/layout.tsx` (route file renders one component); `docs/design.md` tokens only (no hex/px
  literals); inner width as in design-tokens T3's `.page` pattern with `--page-width-wide`.
- **Constraints:**
  - `AppHeader({ children })` renders `<header>` with `AppLogo` on the left and `children` on the right
    (the right side is empty in this ticket).
  - `AppLogo` is a `next/link` to `ROUTES.home` with visible text "Task Manager" and a small CSS tile
    containing ✓ (`aria-hidden`).
  - Server components (no `"use client"`): nothing here needs state.
  - Bar is one row at 360px; no horizontal scroll.
- **Out of scope:** user email, sign out, changes to page components, auth pages.
- **Done when:**
  - [ ] `/`, `/task/new`, `/task/<id>`, `/task/<id>/edit` show the bar; `/auth/signin` (signed out) doesn't.
  - [ ] Logo click → `/`; logo reachable with Tab and has a visible focus ring.
  - [ ] Matches the wireframe at desktop and 360px (check in the browser).
  - [ ] Type-check, lint and tests pass (no logic to unit-test).
- **Stop:** summarise the diff, mark this ticket done, and wait.

### T2 — Show the signed-in user's email
- **Status:** todo
- **Skill:** react-ts
- **Read:** react-ts/ui.md, react-ts/testing.md
- **Depends on:** T1
- **Goal:** The bar shows the current user's email from `GET /users/me`, with loading and error states.
- **Where:** `apps/web/constants/api.ts`, `apps/web/constants/queryKeys.ts`,
  `apps/web/features/auth/auth.service.ts` (+ `auth.service.test.ts`, new),
  `apps/web/features/auth/hooks/useCurrentUser.ts` (new),
  `apps/web/features/auth/components/CurrentUserEmail/CurrentUserEmail.tsx` + `.module.css` (new),
  `apps/web/app/(app)/layout.tsx`.
- **Follow:** `useTasks.ts` (query hook shape), `signIn` in `auth.service.ts` (service shape),
  `TaskBoardPage` (pending / error / data branches).
- **Constraints:**
  - `API_ENDPOINTS.USERS_ME = "/users/me"`, `QUERY_KEYS.currentUser = ["currentUser"]`.
  - `getCurrentUser(signal)` returns `User`; `useCurrentUser()` passes React Query's `signal`.
  - `CurrentUserEmail` is a client component: pending → placeholder; error → renders nothing; data → email
    with `title={email}` and CSS ellipsis.
  - The layout passes `<CurrentUserEmail />` as `AppHeader`'s children (the header stays free of feature imports).
- **Out of scope:** sign out, the 401 redirect (route-protection T4), name/avatar.
- **Done when:**
  - [ ] Signed in, every page's bar shows your email; a 60-character email truncates with "…" and the bar
        stays one row at 360px.
  - [ ] DevTools → Network → block `/users/me` → reload: no email, no crash; throttle to Slow 3G: the
        placeholder shows first.
  - [ ] Tests in `auth.service.test.ts` (mock `@/lib/apiClient`): `getCurrentUser` calls `USERS_ME` and
        returns the user; rejects with the `ApiError` when the request fails.
  - [ ] Type-check, lint and tests pass.
- **Stop:** summarise the diff, mark this ticket done, and wait.

### T3 — Sign out from the navbar (replaces route-protection T5)
- **Status:** todo
- **Skill:** react-ts
- **Read:** react-ts/ui.md
- **Depends on:** T2, route-protection T2 (done)
- **Goal:** A "Sign out" button in the bar ends the session and clears cached data.
- **Where:** `apps/web/constants/api.ts`, `apps/web/features/auth/auth.service.ts`,
  `apps/web/features/auth/hooks/useAuthMutations.ts`, `apps/web/features/auth/auth.constants.ts`,
  `apps/web/features/auth/components/SignOutButton/SignOutButton.tsx` (new),
  `apps/web/app/(app)/layout.tsx`.
- **Follow:** `signIn` → `useSignIn` → `SigninPage` (service → hook → component); `Button` from
  `components/ui` (`variant="secondary"`).
- **Constraints:**
  - `API_ENDPOINTS.AUTH_SIGN_OUT = "/auth/signout"`; `signOut()` service; `useSignOut()` mutation.
  - On success: `queryClient.clear()`, then `router.replace(ROUTES.signIn)`.
  - Labels `SIGN_OUT_LABELS = { idle: "Sign out", pending: "Signing out…" }` in `auth.constants.ts`.
  - If sign-out fails (network), keep the user on the page and re-enable the button (no silent redirect:
    the cookie would still be set).
  - Render after `CurrentUserEmail` inside `AppHeader`'s children.
- **Out of scope:** user menu, sign-out anywhere else, the board header (keeps only "Add new task").
- **Done when:**
  - [ ] Click "Sign out" → `/auth/signin`, `access_token` cookie gone, Back to `/` redirects to sign-in.
  - [ ] Sign in as user A, sign out, sign in as user B → the bar shows B's email.
  - [ ] Button reachable with Tab and Enter; disabled with "Signing out…" while pending.
  - [ ] Tests in `auth.service.test.ts`: `signOut` posts to `AUTH_SIGN_OUT`.
  - [ ] Type-check, lint and tests pass.
- **Stop:** summarise the diff, mark this ticket done, and wait.

## Changelog
- 2026-11-29 — Spec created; absorbs route-protection T5 (sign out moves from the board header to the navbar).
- 2026-11-29 — Header CSS uses design tokens; T1 now depends on design-tokens T1.
