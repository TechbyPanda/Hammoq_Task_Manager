# hammoq_task_manager

Task manager monorepo (npm workspaces + Turborepo, Node >= 24, TypeScript).

## Layout
- `apps/backend`: Express 5 + Mongoose + Zod, ESM (relative imports end in `.js`). Feature modules in
  `modules/<feature>/` (routes → validator → controller → service → repository → model).
- `apps/web`: Next.js 16 + React 19 + React Query + axios, CSS Modules. Feature folders in
  `features/<feature>/`; `app/` is routing only.
- `packages/`: shared eslint and typescript configs (`ui` is currently unused).

## Commands (run from the repo root unless noted)
- `npm run dev` starts both apps: web on :3000, API on :4000 (`/api/v1`).
- `npm run check-types`, `npm run lint` and `npm test` must pass before you finish (a Stop hook
  enforces this for changed apps).
- One app only: `npm run test -w apps/web` (or `-w apps/backend`).
- Tests: Vitest, `*.test.ts` next to the file under test. Web tests use the `@/` alias.

## Env (names only; values live in git-ignored `.env` files)
- backend: `MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGIN`, `PORT`
- web: `NEXT_PUBLIC_API_BASE_URL`

## Rules
- Follow the `node-ts` skill for backend work and `react-ts` for frontend work.
- Multi-file features are planned first with the `plan-feature` skill into `docs/features/<feature>.md`;
  "do T3" / "next ticket" means build that ticket from the spec.
- Smallest diff that solves the task. Ask before adding a dependency or changing shared code
  (`lib/apiClient.ts`, `middleware/`, `errors/`, `components/ui/`).
- Functions everywhere; classes only for error types (`AppError`, `ApiError`).

## Growing the skills
Skills (`.claude/skills/`) grow from real work: follow `.claude/skills/GROWING.md`. In short, when the user
corrects a repeatable mistake, a problem repeats, or they say "always"/"never", propose a one-line rule for
the right skill's `## Lessons` and add it only after they approve.

## Gotchas
- Auth is an httpOnly `access_token` cookie set by the API; the web client uses `withCredentials`, so the
  backend's CORS must allow credentials from `CORS_ORIGIN`.
- The current error shape is `{ message, errors: [{ field, message }] }`. Moving it to
  `{ error: { code, message, details } }` is deliberately deferred: don't change it unprompted.
- Next 16 renamed `middleware.ts` to `proxy.ts`.
