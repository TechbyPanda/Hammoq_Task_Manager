# Design system

Read this before building or restyling any screen. Tokens live in `apps/web/app/globals.css` on `:root`.

## Theme
**Clean Material** (see `.claude/skills/react-ts/themes.md`), kept with this app's own values: Geist font,
Google-like blues and greys, white cards on a light grey page, pill buttons, comfortable density.
No dark mode yet.

## Rules
- **No literals in CSS modules.** Colours, spacing, font sizes, radii and shadows come from the tokens below.
  Allowed literals: `0`, `1px`/`2px` borders and outlines, `50%`, `100%`. A value between two tokens snaps to
  the nearer one; if that visibly breaks a screen, add a token here and in `globals.css` instead of a literal.
- **One breakpoint: 600px.** Phone layout values (`--page-gutter`, `--page-padding-*`) switch in one
  `@media (max-width: 600px)` block in `globals.css`. A component adds its own `@media (max-width: 600px)` only
  when its layout really changes (e.g. a row becomes a column). CSS variables can't be used in media
  conditions, so the number is written literally.
- **Page wrappers** use `--page-gutter`, `--page-padding-top`, `--page-padding-bottom` and one
  `--page-width-*`, e.g. `width: min(100% - 2 * var(--page-gutter), var(--page-width-narrow))`.
- Token names describe the role, not the value. Re-theming changes values, never names.
- Check: `grep -rnE "#[0-9a-fA-F]{3,8}\b|rgb\(" --include=*.module.css apps/web` prints nothing.

## Tokens

| Group | Token | Value |
|---|---|---|
| Colour | `--color-bg` | #f8f9fa |
| | `--color-surface` | #fff |
| | `--color-surface-muted` | #f1f3f4 |
| | `--color-text` | #202124 |
| | `--color-text-secondary` | #3c4043 |
| | `--color-text-muted` | #5f6368 |
| | `--color-text-subtle` | #80868b |
| | `--color-text-disabled` | #9aa0a6 |
| | `--color-border` | #dadce0 |
| | `--color-divider` | #e8eaed |
| | `--color-primary` / `--color-primary-hover` | #1a73e8 / #1765cc |
| | `--color-focus-ring` | rgb(26 115 232 / 18%) |
| | `--color-danger` / `--color-danger-strong` | #d93025 / #b3261e |
| | `--color-danger-bg` / `--color-danger-border` | #fce8e6 / #f8d7d4 |
| | `--color-success` | #188038 |
| Space (4px grid) | `--space-1` … `--space-20` | 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80px (`-1 -2 -3 -4 -5 -6 -8 -10 -12 -16 -20`) |
| Font size | `--font-size-xs` / `-sm` / `-md` / `-lg` | 0.75 / 0.875 / 0.9375 / 1rem |
| | `--font-size-title` | clamp(1.6rem, 4vw, 2rem) |
| | `--font-size-display` | clamp(2rem, 4vw, 2.5rem) |
| Radius | `--radius-sm` / `-md` / `-lg` / `-pill` | 4 / 12 / 16 / 999px |
| Shadow | `--shadow-sm` | 0 1px 2px rgb(60 64 67 / 8%) |
| | `--shadow-md` | 0 2px 8px rgb(60 64 67 / 8%) |
| | `--shadow-lg` | 0 3px 8px rgb(60 64 67 / 12%) |
| | `--shadow-raised` | 0 1px 3px rgb(60 64 67 / 24%) |
| Layout | `--page-width-wide` / `-medium` / `-narrow` / `-auth` | 1280 / 900 / 760 / 440px |
| | `--page-gutter` | 24px (phone 16px) |
| | `--page-padding-top` | 48px (phone 32px) |
| | `--page-padding-bottom` | 80px (phone 56px) |
| | `--header-height` | 64px |
| Font | `--font-sans` | Geist, Arial, sans-serif |
| | `--font-mono` | Geist Mono, monospace |

## Component variants
Buttons: filled pill (primary), outlined (secondary), danger. Inputs: outlined with the label above.
Feedback: inline loading and error messages. Cards: white surface, light shadow.
