---
name: react-ts-pr-checklist
description: Coding conventions and pre-PR review checklist for React / Next.js + TypeScript projects, distilled from real PR review comments. Use whenever you write or change a React component, custom hook, data-fetching call (React Query, RTK Query, SWR, fetch), or TypeScript type in any React codebase, and again before finishing a task, self-reviewing a diff, or opening a PR — even if the user doesn't mention "conventions" or "review".
---

# React + TypeScript PR checklist

These rules come from review comments that kept repeating across PRs. Most of them exist for one reason:
a reviewer should be able to read your diff, see only what the task needed, and trust that it fits the
codebase it lives in. Follow them while coding, then run **Before you finish** at the end.

## 0. Learn the repo first

Every project has its own answers to "where do components live", "how do we fetch data", "how do we
merge classNames". Before writing code, spend a minute finding them, because matching the repo beats any
generic rule below:

- `package.json` — React/Next version, data layer (React Query, RTK Query, SWR, plain fetch), styling
  (Tailwind, CSS Modules, styled-components), class-merge helper (`cn`, `clsx`, `classnames`).
- Project guidelines (`CLAUDE.md`, `CONTRIBUTING.md`, `.claude/*.md`) — these override this skill.
- Two or three existing features similar to yours — copy their folder layout, naming and patterns.

## 1. Reuse before you build

- Before writing new UI (tabs, toggles, tables, badges, loaders, modals, label/value rows), search the
  repo for an existing component and use it, even if it looks slightly different from the mock.
  Typical places: `components/`, `components/ui/`, `shared/`, a design-system package.
- Match how the rest of the app already looks; consistency beats copying the mock pixel for pixel.
  If the design truly needs something new, ask before building a parallel component.
- When you need a piece that is private to another file, move it to its own shared file. Don't export
  it from a component file that will import yours back — that creates a circular import.

## 2. Options and state

- Options are `{ label, value }[]` (or whatever shape the repo uses). State holds the stable `value`,
  never the display label — labels change with copy edits and translations, values don't.

  ```ts
  const DETAIL_TAB = { PLAN: "plan", VOUCHER: "voucher" } as const;
  type DetailTab = (typeof DETAIL_TAB)[keyof typeof DETAIL_TAB];

  const DETAIL_TAB_OPTIONS: { label: string; value: DetailTab }[] = [
    { label: "Plan Details", value: DETAIL_TAB.PLAN },
    { label: "Voucher Details", value: DETAIL_TAB.VOUCHER },
  ];
  const [activeTab, setActiveTab] = useState<DetailTab>(DETAIL_TAB.PLAN);
  ```

- One source of truth per piece of state. Derive values during render instead of syncing two states
  with `useEffect`.

## 3. Types

- API values from a fixed set (status, type, unit) → string-literal union, not `string`.
  Label maps use `Record<ThatUnion, string>` so a missing label becomes a compile error.

  ```ts
  export type OrderStatus = "PENDING" | "SHIPPED" | "DELIVERED" | "CANCELLED";
  const ORDER_STATUS_LABEL: Record<OrderStatus, string> = { ... };
  ```

- Types must match the real API response. Mark a field optional (`?`) only when the API can omit it.
- Don't use `?.` on a value the type says is always there; it hides type mistakes and confuses readers.
  Use it only where `undefined` is really possible (optional field, index lookup, `find`).
- No `any`. If you truly need an escape hatch, use `unknown` and narrow, or leave a comment saying why.

## 4. One rule, one helper

- If the same data shape is read in two places, read it the same way through one helper. Never
  `arr[0]` in one file and `arr[arr.length - 1]` in another for the same kind of array.
- Put the reason in a one-line comment on the helper when the shape is not obvious.

## 5. Components and hooks

- Keep a component to one feature. When a second feature (like a new tab) grows inside it, extract it
  into its own component that takes only the props it needs and owns its own empty/loading state.
- Data fetching and business logic go in custom hooks; components render.
- Show API values as they come (pre-formatted strings, colours). Don't invent derived UI the user didn't
  ask for (e.g. "Credited/Debited" labels worked out from a `+`/`-` sign).
- Every `useEffect` needs a reason that can't be met by derived state, memoization or an event handler.

## 6. Styling

- A className string repeated on several elements → one named constant, merged with the repo's helper
  (`cn` / `clsx`). With CSS Modules, a shared class instead.

  ```ts
  const CELL_PADDING = "px-2 py-2.5 sm:px-3 sm:py-3 lg:px-4";
  <td className={cn("font-medium", CELL_PADDING)}>
  ```

## 7. APIs

- Before adding an endpoint or request, check whether an existing one already returns the data.
  Confirm with the user before building new API plumbing (auth tokens, headers, extra clients).
- Reads are queries, writes are mutations (`useQuery`/`useMutation`, `builder.query`/`builder.mutation`).
  GET requests send data as query params, never a body.
- Shape the response once (`select`, `transformResponse`, or a mapper in the service) so components get
  only what they need.
- Don't fire a request until its required args exist (`enabled: !!id`, `skip: !id`).
- Don't change the shared API client / base query for one endpoint unless the user agrees — every
  other request goes through it.

## 8. Mock data

- Backend not ready → keep the mock in its own file (`xxx.mock.ts`) and use it in exactly one place:
  `data ?? MOCK_DATA` with a `// TODO: remove once backend sends <field>` comment.
  Removing it must be: delete the file + that one line.

## Before you finish

Diff against the branch you'll merge into (`git diff <base-branch>`) and check every line:

- [ ] Only changes needed for the request. No refactors, renames or "clean-ups" of unrelated code.
- [ ] No formatting-only or line-ending changes in lines you didn't otherwise touch.
- [ ] No `console.log`, debug code, unused imports or dead files.
- [ ] No mock data or TODOs left once the real API is live.
- [ ] Planning / scratch files (e.g. `*_PLAN.md`) are not committed.
- [ ] Reused existing components; nothing hand-rolled that the repo already has.
- [ ] Fixed value sets are unions; no needless `?.`; no `any`.
- [ ] Type-check passes for the files you touched (`npx tsc --noEmit`, or the repo's `typecheck` script),
      and lint passes if the repo has one.
