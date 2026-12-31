# Building UI: HTML, CSS and UX (read when building or restyling a screen or component)

A good screen is obvious to use, consistent with the rest of the app, and works for everyone (keyboard,
screen reader, phone). It is not decorated. If the feature has a spec, build exactly its Screens block; if
there is no spec and the screen is new, ask before designing it (purpose, data, actions, states).

## 1. Consistency first
- Reuse `components/ui` (Button, FormField, FeedbackMessage, …) and copy the layout of the closest existing
  screen. A new shared component needs a second real use and the user's OK.
- The app's look is recorded in `docs/design.md` (theme + overrides). None yet, or the user wants a new
  look? Agree one with the user from [themes.md](themes.md) before styling anything.
- Use design tokens (CSS variables in `globals.css`) for colour, spacing, radius, font size and shadow.
  No new hex values or one-off pixel sizes in component CSS. If a token is missing, add it once to
  `globals.css`, not inline. If the repo has no tokens yet, say so and use the default scale below.
- One visual language: same button for the same kind of action, same spacing between the same kinds of
  elements, same wording for the same thing.

### Default scale (when the repo has no tokens)
Every value comes from these lists; never invent one. Between two steps, pick the nearer one.

| What | Values |
|---|---|
| Spacing (padding, margin, gap) | 4 · 8 · 12 · 16 · 24 · 32 · 48px = `0.25 · 0.5 · 0.75 · 1 · 1.5 · 2 · 3rem` |
| Font size | 12 · 14 · 16 · 20 · 24 · 32px = `0.75 · 0.875 · 1 · 1.25 · 1.5 · 2rem`; weights 400 and 600 only |
| Line height | 1.5 text · 1.2 headings |
| Radius | 4px small (checkbox, tag) · 8px inputs, buttons, cards · 999px pills and chips |
| Border | `1px solid` border colour |
| Focus | `outline: 2px solid` primary; `outline-offset: 2px` |
| Control height | 40px (`2.5rem`) for buttons, inputs, chips |
| Shadow | none, or `0 1px 2px rgb(0 0 0 / 6%)` for a raised card |
| Motion | `150ms ease` |

| Colour role | Value | Colour role | Value |
|---|---|---|---|
| bg (page) | `#f9fafb` | border | `#d1d5db` |
| surface (cards, inputs) | `#ffffff` | border hover | `#9ca3af` |
| text | `#111827` | primary | `#2563eb` |
| muted text | `#6b7280` | primary soft (selected bg) | `#eff6ff` |
| danger | `#dc2626` | success | `#15803d` |

Which spacing goes where:
- **4:** icon ↔ its text.
- **8:** items in one group (chips, buttons in a row, label ↔ input); vertical padding of a control.
- **12:** horizontal padding of a control (so a control is `padding: 8px 12px`).
- **16:** card padding; gap between cards.
- **24:** between sections of a page.
- **32–48:** page padding and big breaks.

## 2. Semantic HTML
- Use the element that already means the thing: `<button>` for actions, `<a>`/`Link` for navigation,
  `<form>` with a submit button for forms, `<table>` for tabular data, lists for lists.
- One `<h1>` per page; headings follow the page outline, not font size.
- Landmarks: `<header>`, `<nav>`, `<main>`, `<footer>`.
- Every input has a visible `<label>` (via `FormField`); placeholder is a hint, never the label.
- Images have `alt` (empty `alt=""` when purely decorative).

## 3. Accessibility
- Everything works with the keyboard alone, in a logical tab order; nothing traps focus except an open
  modal, which returns focus when closed.
- Focus is always visible (`:focus-visible` style); never `outline: none` without a replacement.
- Colour contrast at least 4.5:1 for text; never use colour alone to carry meaning (add text or an icon).
- Errors are linked to their field (`aria-describedby`, `aria-invalid`, as `FormField` does).
- Prefer native elements over ARIA; add ARIA only when no native element fits.
- Click targets at least ~40px high.

## 4. CSS
- CSS Modules, one file per component, class names describing the role (`.header`, `.title`), not the look
  (`.blueText`).
- Layout with flexbox/grid and `gap`; no margins pushing siblings around; no fixed heights on content.
- Mobile-first: base styles for small screens, `min-width` media queries to add space. Must work down to 360px
  wide without horizontal scrolling.
- Units: `rem` for font sizes, the spacing tokens for space; avoid `!important`, deep selectors and z-index
  wars.
- Motion is short (≤200ms), purposeful, and turned off under `prefers-reduced-motion`.

## 5. UX rules
- **One primary action per screen**, visually strongest; the rest secondary.
- **Every data view handles all states:** loading (skeleton or message), empty (explain + call to action),
  error (what happened + retry), success (confirm what changed).
- **Forms:** validate on submit, show errors inline next to the field and keep what the user typed; disable
  submit and show progress while sending ("Saving…"); focus the first invalid field.
- **Destructive actions** ask for confirmation naming the thing ("Delete 'Fix login bug'?"), or offer undo.
- **Feedback within 100ms** for every click: pressed state, spinner, or optimistic update.
- **Words:** short, specific labels with verbs ("Save task", not "Submit"); errors say how to fix it; no
  jargon or error codes shown to users. All text lives in constants.
- **Long content:** truncate with a tooltip or a detail view; never let one long value break the layout.

## 6. Check before calling it done
- Matches the spec's wireframe and states (or the closest existing screen).
- Tab through the whole screen with the keyboard; every action reachable, focus always visible.
- Resize to 360px wide; nothing overflows.
- Try: empty data, a very long title, a slow network (DevTools throttling), a server error.
- Look at it in the browser. Code that compiles is not a finished screen; take a screenshot if the user
  wants one.
