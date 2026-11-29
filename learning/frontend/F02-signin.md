# F02 — Sign-in (YOU build it; tutor reviews)

**Hand-off level 2:** layout, route, form skeleton and types are given. You write the data layer,
validation and wiring. Reference implementation to copy *patterns* from (not code blindly): sign-up (F01).

## Backend contract
`POST /api/v1/auth/signin`, body `{ email, password }` (strict: no other keys)
- `200` → the public user JSON, and sets the httpOnly `access_token` cookie
- `400` → `{ message: "Invalid input", errors: [{ field, message }] }`
- `401` → `{ message: "Invalid email or password" }` (same message for wrong email AND wrong password)

## Already done for you
- `app/auth/signin/page.tsx`: route
- `features/auth/components/SigninPage/SigninPage.tsx`: layout with `AuthCard`, placeholder submit handler
- `features/auth/components/SigninForm/SigninForm.tsx`: email field, submit button, server error message
- `features/auth/auth.types.ts`: `SignInPayload`, `SignInField`
- The Sign up ↔ Sign in links between both pages

## Your tasks — search the code for `TODO(F02-`
Do them in order; each step should still pass `npm run check-types` and `npm run lint` in `apps/web`.

| Step | File | What |
|---|---|---|
| F02-1 | `constants/api.ts` | Add the sign-in endpoint |
| F02-2 | `features/auth/auth.service.ts` | `signIn(payload)` |
| F02-3 | `features/auth/hooks/useAuthMutations.ts` | `useSignIn()` |
| F02-4 | `features/auth/components/SigninPage/SigninPage.tsx` | Replace the `alert` placeholder with the hook + redirect; pass real `isPending` / `error` down |
| F02-5a | `features/auth/auth.validation.ts` + `auth.constants.ts` | `validateSignIn(values)` + its messages |
| F02-5 | `features/auth/components/SigninForm/SigninForm.tsx` | Client-error state, call validation, trim email |
| F02-6 | `features/auth/components/SigninForm/SigninForm.tsx` | Password field + `error` on both fields |

## Done when
- [ ] Empty submit → inline errors under email and password, **no network request** (check DevTools → Network)
- [ ] Wrong password → "Invalid email or password" shown; button re-enables
- [ ] Correct credentials → lands on `/`; `access_token` cookie exists; Back button does not return to sign-in
- [ ] Button shows "Signing in…" and is disabled while the request runs
- [ ] No string literals for messages in components; no `useEffect`; no `../` imports across folders
- [ ] `npm run check-types` and `npm run lint` pass

## Questions to answer (write your answers below; they go into your notes)
1. Which sign-up pieces did you reuse unchanged, and which did you write fresh? Why not one shared `AuthForm`?
2. Why does sign-in skip the password length rules that sign-up has?
3. Which `autoComplete` does the sign-in password use, and what breaks if you copy `new-password`?
4. Why trim the email but never the password?
5. Why does the backend return the *same* 401 message for "no such email" and "wrong password"?
6. `router.push` or `router.replace` after sign-in? Why?

### My answers
1.
2.
3.
4.
5.
6.

## When finished
Tell the tutor "F02 done". You'll get a PR-style review; mistakes go into a "Mistakes I made" section here.
