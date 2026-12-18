# Design tokens and consistent page layout

Status: in-progress
Requested: 2026-11-29 · "we also don't have proper global CSS, right? We have multiple files with different
padding structures, and all those variables are also not present"

## Goal
One set of CSS variables (colours, spacing, type, radius, shadow, page layout) in `globals.css`, used by
every CSS module, so screens look consistent and a look change is one edit instead of twelve.

## Today (audit, 2026-11-29)
- `globals.css`: reset + body background/colour only. No variables.
- 12 CSS modules hard-code ~20 colours (all variations of one Google-like palette), ~25 one-off spacing
  values (10, 11, 13, 14, 18, 22, 28, 36px…), 8 font sizes between 0.75–1rem, 7 radii, 4 shadows.
- Page wrappers differ: widths 1280/900/760/440, top padding 64 (board, auth) vs 48 (task pages), and each
  repeats its own `@media (max-width: 600px)` override for gutter and padding.

## Acceptance criteria
- [ ] `globals.css` defines the tokens below on `:root`; the phone values (gutter, page padding) switch
      in **one** `@media (max-width: 600px)` block there.
- [ ] No CSS module contains a hex/`rgb()` colour; spacing, font size, radius and shadow use tokens. Allowed
      literals: `0`, `1px`/`2px` borders/outlines, `50%`, `100%`, `999px` pills, `clamp()` inside a token.
      Check: `grep -rnE "#[0-9a-fA-F]{3,8}\b|rgb\(" --include=*.module.css apps/web` → no output.
- [ ] Every page wrapper (`AuthCard`, `TaskBoardPage`, `TaskDetailPage`, `TaskFormPage`) uses
      `--page-gutter`, `--page-padding-top`, `--page-padding-bottom` and one `--page-width-*`, with no
      media query of its own for those values.
- [ ] Before/after screenshots of `/`, `/task/<id>`, `/task/new`, `/auth/signin` at 1280px and 360px look the
      same apart from the intended changes in **Decisions** (snapped spacing, task pages' top padding).
- [ ] `docs/design.md` records the theme and the token table; future screens read it instead of guessing.

## Tokens (values in `globals.css`)
- **Colour:** `--color-bg` #f8f9fa · `--color-surface` #fff · `--color-surface-muted` #f1f3f4 ·
  `--color-text` #202124 · `--color-text-secondary` #3c4043 · `--color-text-muted` #5f6368 ·
  `--color-text-subtle` #80868b · `--color-text-disabled` #9aa0a6 · `--color-border` #dadce0 ·
  `--color-divider` #e8eaed · `--color-primary` #1a73e8 · `--color-primary-hover` #1765cc ·
  `--color-focus-ring` rgb(26 115 232 / 18%) · `--color-danger` #d93025 · `--color-danger-strong` #b3261e ·
  `--color-danger-bg` #fce8e6 · `--color-danger-border` #f8d7d4 · `--color-success` #188038
- **Space (4px grid):** `--space-1` 4 · `-2` 8 · `-3` 12 · `-4` 16 · `-5` 20 · `-6` 24 · `-8` 32 ·
  `-10` 40 · `-12` 48 · `-16` 64 · `-20` 80 (px)
- **Font size:** `--font-size-xs` 0.75rem · `-sm` 0.875rem · `-md` 0.9375rem · `-lg` 1rem ·
  `--font-size-title` clamp(1.6rem, 4vw, 2rem) · `--font-size-display` clamp(2rem, 4vw, 2.5rem)
- **Radius:** `--radius-sm` 4px · `-md` 12px · `-lg` 16px · `--radius-pill` 999px
- **Shadow:** `--shadow-sm` 0 1px 2px rgb(60 64 67 / 8%) · `-md` 0 2px 8px rgb(60 64 67 / 8%) ·
  `-lg` 0 3px 8px rgb(60 64 67 / 12%) · `--shadow-raised` 0 1px 3px rgb(60 64 67 / 24%)
- **Layout:** `--page-width-wide` 1280px · `-medium` 900px · `-narrow` 760px · `-auth` 440px ·
  `--page-gutter` 24px (phone 16px) · `--page-padding-top` 48px (phone 32px) ·
  `--page-padding-bottom` 80px (phone 56px) · `--header-height` 64px
- **Font:** `--font-sans` var(--font-geist-sans), Arial, sans-serif · `--font-mono` var(--font-geist-mono), monospace

## API contract
None (CSS only).

## Screens
No new screens. Every existing screen keeps its layout; only the spacing changes listed in Decisions are visible.

## Data changes
None.

## Edge cases
- CSS variables can't be used inside `@media (...)` conditions: the 600px breakpoint stays a literal,
  written once in `globals.css` for layout tokens and only where a component truly re-lays out.
- A value that sits between two tokens snaps to the nearer one (ties go to the smaller), at most 4px of
  change. If a snap visibly breaks a screen, stop and propose a new token instead of a literal.

## Out of scope
- A new theme, dark mode, a new font (keeps Geist), restyling components.
- Stylelint or any CSS lint rule (new dependency); the grep in Acceptance criteria is the check for now.
- A `PageContainer` React component (would touch every page's TSX); layout tokens cover it with CSS only.
- Utility classes / Tailwind.
- The app header (its own spec: [app-header.md](app-header.md), which uses these tokens).

## Decisions
- **Separate spec, built before the header:** a 12-file refactor shouldn't be mixed with a new feature. app-header T1 depends on T1 here, so the header uses tokens from the start.
- **Theme = Clean Material**, the current look (react-ts/themes.md), kept with the repo's own values
  (Geist, current blues/greys). Recorded in `docs/design.md`.
- Tokens live in `app/globals.css` on `:root`: Next already loads it once, and there are no new files or imports.
- Token names describe the role (`--color-text-muted`), not the value (`--grey-600`), so a re-theme changes values, not names.
- **Intended visible changes:** spacing snaps to the 4px grid (≤ 4px shifts, e.g. 18→16/20, 22→24, 10→8/12);
  all pages use one top padding (48px; the board and auth lose 16px at the top, which the new header
  replaces anyway); radii 10/18 → 12/16; font sizes 0.8/0.825 → 0.875 or 0.75 and 0.9/0.925/0.95 → 0.9375.
- The page width stays per screen (wide board, narrower forms) but comes from the 4 width tokens.
- Editing `components/ui/*` CSS is shared code: approved by this request (values only, no API changes).
- No unit tests: there's no logic. Verification is the grep + before/after screenshots in each ticket.

## Open questions
None.

## Tickets

### T1 — Tokens in globals.css + design.md
- **Status:** done
- **Skill:** react-ts
- **Read:** react-ts/ui.md, react-ts/themes.md
- **Depends on:** —
- **Goal:** All tokens exist on `:root` and the theme is written down; nothing uses them yet.
- **Where:** `apps/web/app/globals.css`, `docs/design.md` (new), `apps/web/app/layout.tsx` (move the Geist
  font variable classes from `<body>` to `<html>` so `--font-sans` resolves on `:root`).
- **Follow:** the Tokens section above (exact names and values); themes.md "recorded in docs/design.md".
- **Constraints:** group tokens with a one-line comment per group; one `@media (max-width: 600px)` block
  that only redefines `--page-gutter`, `--page-padding-top`, `--page-padding-bottom`; `html`/`body` use
  `--color-bg`, `--color-text`, `--font-sans`. `design.md`: theme name, token table, the 600px breakpoint rule,
  "no literals in CSS modules" rule.
- **Out of scope:** any `*.module.css` file.
- **Done when:**
  - [x] DevTools → `<html>` → Computed shows the tokens; at 360px `--page-gutter` is 16px.
        (Verified from the served page: Geist classes on `<html>`, tokens + 600px block in the served CSS.)
  - [x] The app looks unchanged (nothing uses the tokens yet; `html`/`body` read the same values via tokens).
  - [x] Type-check, lint and tests pass.
- **Stop:** summarise the diff, mark this ticket done, and wait.

### T2 — Shared UI components use tokens
- **Status:** in-progress
- **Skill:** react-ts
- **Read:** react-ts/ui.md
- **Depends on:** T1
- **Goal:** `Button`, `FormField` and `FeedbackMessage` styles use only tokens.
- **Where:** `apps/web/components/ui/Button/Button.module.css`,
  `apps/web/components/ui/FormField/FormField.module.css`,
  `apps/web/components/ui/FeedbackMessage/FeedbackMessage.module.css`.
- **Follow:** Tokens section; snapping rule in Edge cases.
- **Constraints:** CSS values only. No class renames, no TSX changes; focus rings stay visible.
- **Out of scope:** feature CSS, new variants.
- **Done when:**
  - [x] The grep from Acceptance criteria returns nothing for these 3 files.
  - [ ] Buttons (primary/secondary/danger, hover, focus, disabled) and inputs (error state) look the same
        on `/auth/signin` and `/task/new` (before/after screenshots).
        (Pending: no browser in the session; to be checked by the user.)
  - [x] Type-check, lint and tests pass.
- **Stop:** summarise the diff, mark this ticket done, and wait.

### T3 — Auth screens use tokens
- **Status:** todo
- **Skill:** react-ts
- **Read:** react-ts/ui.md
- **Depends on:** T1
- **Goal:** Sign-in/sign-up CSS uses only tokens, and the page wrapper uses the layout tokens.
- **Where:** `apps/web/features/auth/components/AuthCard/AuthCard.module.css`,
  `.../SigninForm/SigninForm.module.css`, `.../SignupForm/SignupForm.module.css`.
- **Follow:** Tokens section; `.page` = `width: min(100% - 2 * var(--page-gutter), var(--page-width-auth))`,
  padding from the page tokens.
- **Constraints:** remove the `.page` phone override (the tokens handle it); keep any other phone rule only
  if the layout really changes.
- **Out of scope:** TSX, copy, form behaviour.
- **Done when:**
  - [ ] Grep clean for these files; `/auth/signin` and `/auth/signup` match the before screenshots at 1280
        and 360px (except the 16px less top padding).
  - [ ] Type-check, lint and tests pass.
- **Stop:** summarise the diff, mark this ticket done, and wait.

### T4 — Task board uses tokens
- **Status:** todo
- **Skill:** react-ts
- **Read:** react-ts/ui.md
- **Depends on:** T1
- **Goal:** Board page, board header and task list CSS use only tokens.
- **Where:** `apps/web/features/tasks/components/TaskBoardPage/TaskBoardPage.module.css`,
  `.../TaskBoardHeader/TaskBoardHeader.module.css`, `.../TaskList/TaskList.module.css`.
- **Follow:** T3's `.page` pattern with `--page-width-wide`; title uses `--font-size-display`.
- **Constraints:** same as T3.
- **Out of scope:** TSX, list behaviour, empty-state copy.
- **Done when:**
  - [ ] Grep clean for these files; `/` matches the before screenshots at 1280 and 360px (with the planned
        spacing snaps), including the empty list and a task with a long title.
  - [ ] Type-check, lint and tests pass.
- **Stop:** summarise the diff, mark this ticket done, and wait.

### T5 — Task detail and form screens use tokens
- **Status:** todo
- **Skill:** react-ts
- **Read:** react-ts/ui.md
- **Depends on:** T1
- **Goal:** Detail page, form page and task form CSS use only tokens; the whole app passes the grep.
- **Where:** `apps/web/features/tasks/components/TaskDetailPage/TaskDetailPage.module.css`,
  `.../TaskFormPage/TaskFormPage.module.css`, `.../TaskForm/TaskForm.module.css`.
- **Follow:** T3's `.page` pattern (`--page-width-medium` detail, `--page-width-narrow` form).
- **Constraints:** same as T3.
- **Out of scope:** TSX, form validation.
- **Done when:**
  - [ ] The grep from Acceptance criteria returns nothing for the **whole** `apps/web` (spec done).
  - [ ] `/task/<id>`, `/task/new`, `/task/<id>/edit` match the before screenshots at 1280 and 360px.
  - [ ] Type-check, lint and tests pass.
- **Stop:** summarise the diff, mark this ticket done, and wait.

## Changelog
- 2026-11-29 — Spec created.
- 2026-11-29 — T1: added `app/layout.tsx` to Where. `--font-sans` references `--font-geist-sans`, which Next
  defined on `<body>`; a custom property is resolved where it's declared, so on `:root` it would be invalid
  and the app would fall back to a serif font. The Geist classes move to `<html>` (user's choice).
