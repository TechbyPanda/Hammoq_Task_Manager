# F01 — Sign-up flow (built by the tutor, read and explain it)

## Problem
The backend has `POST /api/v1/auth/signup`. The web app had empty `SignupPage` / `AuthForm` shells,
an `apiClient` that did not send cookies, and dropped the backend's per-field errors.

## What was built — the layers, top to bottom

```
app/auth/signup/page.tsx                      Route (Server Component): metadata + <SignupPage/>
features/auth/components/SignupPage/          Page: picks the hook, decides where to go on success
features/auth/components/AuthCard/            Card layout shared by sign-up and sign-in
features/auth/components/SignupForm/          Form: fields, client validation, shows errors
components/ui/FormField/                      Primitive: label + input + error + a11y wiring (any feature)
features/auth/hooks/useAuthMutations.ts       useSignUp(): React Query mutation
features/auth/auth.service.ts                 signUp(): plain async fn, URL + payload → User
features/auth/auth.validation.ts              validateSignUp(): pure function, testable without React
features/auth/auth.constants.ts / .types.ts   limits, messages / User, SignUpPayload, SignUpFormValues
lib/apiClient.ts                              axios instance: withCredentials, turns HTTP errors into ApiError
constants/api.ts, routes.ts                   app-wide URLs
```

Folder rules are in `.claude/frontend_guidelines.md` section 11 (feature-first, like the backend's `modules/`).

Data flow on submit:
`SignupForm.handleSubmit` → read FormData → `validateSignUp` → (errors? show, stop)
→ `toSignUpPayload` (drops confirmPassword) → `onSubmit` prop → `SignupPage.handleSignUp`
→ `useSignUp().mutate` → `auth.service.signUp` → `apiClient.post`
→ 201: cookie set by API, `router.replace(home)` · 4xx: `ApiError` → back down as `submitError`.

## Key concepts

1. **Each layer has one job.** Page = orchestration, Form = UI + validation, Hook = server state,
   Service = HTTP, apiClient = transport + error normalisation. Swap axios for fetch → only `lib/` changes.
2. **Separate forms over one "AuthForm" with a `mode` prop.** Sign-up and sign-in differ in fields,
   validation, autocomplete and messages; a mode flag spreads `if (mode === ...)` everywhere.
   Share the *primitive* (`FormField`), not the whole form. Composition over configuration.
3. **Derived state, not synced state.** Server field errors are computed from `submitError`
   during render. Only client errors live in `useState`. No `useEffect` copying one into the other.
4. **Uncontrolled inputs + FormData** when you only need values on submit: no per-keystroke re-renders.
5. **`noValidate`** turns off the browser's popup bubbles so every error shows the same way (inline),
   while keeping `type="email"`, `autoComplete="new-password"` etc. for keyboards and password managers.
6. **Pick payload fields explicitly.** The backend schema is `.strict()`; sending `confirmPassword` → 400.
   Same rule as the backend's "never `Model.create(req.body)`".
7. **`withCredentials: true`**: web (:3000) and API (:4000) are different origins. Without it the browser
   neither stores nor sends the httpOnly cookie. Backend must reply `Access-Control-Allow-Credentials`
   (`cors({ credentials: true, origin })`, and origin cannot be `*`).
8. **httpOnly cookie** = JS cannot read the token → XSS cannot steal it. That is why the frontend never
   touches the token at all.
9. **Client validation is UX, server validation is security.** Limits are mirrored in `constants/auth.ts`,
   but the backend stays the authority.
10. **`router.replace` vs `push`** after sign-up: Back should not return to the sign-up form.
11. **`useId`** for input ids: unique even if two forms render on one page; `aria-describedby`
    links the input to its error for screen readers.
12. **Route files stay Server Components**: they can export `metadata`; the interactive part is a
    `"use client"` component they render.

## Mistakes / review notes on my starting code
- `AuthForm` + `Auth.module.css` + `random.tsx` were empty placeholders. Delete them; `SignupForm` replaces `AuthForm`.
- New files used `export default`; the rest of the codebase uses named exports (`TaskForm`, `NewTaskPage`).
  Rule: named exports for components, `default` only where Next.js requires it (`page.tsx`, `layout.tsx`).
- `SignupPage` was a non-client component; it now needs `"use client"` because it uses hooks.

## Interview Q&A
- **Why is the token in an httpOnly cookie instead of localStorage?** JS can't read httpOnly cookies, so an XSS bug can't exfiltrate the token. Trade-off: you need CSRF protection (here `SameSite=lax`).
- **What does `withCredentials` do?** Tells the browser to include and accept cookies on cross-origin requests. Needs the server to send `Access-Control-Allow-Credentials: true` and a specific origin.
- **Why not store server errors in state?** They already exist in the mutation's `error`. Copying them creates two sources of truth that can drift; derive during render instead.
- **Controlled vs uncontrolled inputs — when each?** Controlled when the UI reacts to every keystroke (live validation, formatting, dependent fields). Uncontrolled when you only need values on submit.
- **Why validate on both client and server?** Client = fast feedback; server = the only check an attacker can't skip.
- **Why one central place (interceptor) that parses error JSON?** When the backend error shape changes, only one file changes.

## Pending (your exercises)
- **F02 — Sign-in**: see [F02-signin.md](F02-signin.md).
- Later: when `learn/01-typed-errors` merges, the backend error shape becomes `{ error: { code, message, details } }` → update the interceptor only.
- Later: refactor `TaskForm` to use `FormField` (needs textarea/select support).

## Restructure (done by tutor after F01)
Moved from type-first (`components/pages`, `components/forms`, `hooks`, `services`, `types`) to feature-first (`features/auth`, `features/tasks`, `components/ui`) with the `@/` alias. Why: one convention instead of two; matches backend `modules/`; deleting a feature = deleting its folder; no `../../../` imports.
