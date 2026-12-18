# Drag and drop tasks

Status: in-progress
Requested: 2026-12-17 · "create a draggable task so I can drag and drop a task in the frontend"

## Goal
On the task board, a signed-in user can drag a task card from one status column to another to change its
status, without opening the edit page. Keyboard and touch users can do the same through a "Move to" menu
on each card.

## Acceptance criteria
- [ ] Dragging a card from "To Do" and dropping it on "In Progress" moves it there at once (before the API
      answers) and saves `status: "in-progress"`; after a reload it is still in "In Progress".
- [ ] While a card is dragged over a column that is not its own, that column is highlighted; the highlight
      goes away on drop, on drag leave and on cancel (Esc or drop outside).
- [ ] Dropping a card on its own column, or outside any column, changes nothing and sends no request.
- [ ] Column counts update together with the move.
- [ ] If saving fails, the card goes back to its original column and the board shows
      "Task could not be moved. Please try again."; the message clears on the next successful move.
- [ ] Each card has a "Move to" control listing the other two statuses; choosing one has the same effect
      as dropping the card there (same optimistic move, same rollback). It works with the keyboard alone.
- [ ] Clicking a card (without dragging) still opens `/task/:id`.
- [ ] A move that ends in a 401 still sends the user to sign-in (existing `apiClient` behaviour).

## API contract
No new endpoints. Existing, now used by the board:
`PATCH /api/v1/task/:id`
- Request: `{ "status": "todo" | "in-progress" | "done" }` (the validator already accepts a partial body)
- `200` → the updated task
- `400` invalid status/id · `401` not signed in · `404` task not found → `{ message, errors }`

## Screens

### Screen: Task board (`/`), changed
- **Purpose:** see all tasks by status and move them along quickly.
- **Primary action:** drag a card to another column · **Secondary:** "Move to" menu, open a card, Add new task
- **Data (priority order):** unchanged (title, description, column count).
- **States:** loading/empty/error of the list unchanged · dragging: card at 50% opacity, target column
  highlighted (blue dashed border, tinted background) · move failed: error message above the board, card
  back in place · moving: no spinner (the move is optimistic).
- **Responsive:** below 850px the columns stack (unchanged); native drag is unreliable on touch screens, so
  phones use the "Move to" menu.
- **Wireframe:**
  ```
  ┌ Tasks ─────────────────────────────────────────────────── [Add new task] ┐
  │ ⚠ Task could not be moved. Please try again.        (only after a failure)│
  │ ┌ ● To Do        2 ┐ ┌ ● In Progress  1 ┐ ┌ ● Done          0 ┐           │
  │ │┌───────────────┐ │ │┌───────────────┐ │ ┆                   ┆ ← drop    │
  │ ││ Write spec    │ │ ││ Build board   │ │ ┆   (highlighted    ┆   target  │
  │ ││ short desc…   │ │ ││               │ │ ┆    while a card   ┆           │
  │ ││   Move to [▾] │ │ ││   Move to [▾] │ │ ┆    is over it)    ┆           │
  │ │└───────────────┘ │ │└───────────────┘ │ ┆                   ┆           │
  │ │┌ ─ ─ ─ ─ ─ ─ ─ ┐ │ │                  │ ┆   No tasks here   ┆           │
  │ │  (dragged card,  │ │                  │ ┆                   ┆           │
  │ │   50% opacity)   │ │                  │ ┆                   ┆           │
  │ └──────────────────┘ └──────────────────┘ └┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┘           │
  └──────────────────────────────────────────────────────────────────────────┘
  "Move to [▾]" options: the two other statuses, e.g. "In Progress", "Done".
  ```

## Data changes
None.

## Edge cases
- A request is still in flight when the same card is moved again: cancel the outgoing `tasks` refetch
  before each optimistic update and refetch once after settle, so the final state matches the server.
- The task was deleted elsewhere (404): roll back, show the error, and the refetch after settle removes it.
- Dragging text or a link from outside the board onto a column: ignored (only our own drag data type is
  accepted).
- Dragging a card's link must not navigate or open a new tab.

## Out of scope
- Reordering inside a column or keeping a custom order (needs a `position` field and a reorder endpoint:
  separate feature).
- A drag-and-drop library (`@dnd-kit` etc.): rejected for now in favour of no new dependency.
- Touch dragging: phones use the "Move to" menu.
- Moving tasks on the task detail or edit pages.
- Switching TaskList's hard-coded colours to design tokens (belongs to `design-tokens.md` T2/T3).
- Undo after a move.

## Decisions
- Native HTML5 Drag and Drop API, no dependency (user's choice, 2026-12-17). Native DnD has no keyboard or
  touch support, so the "Move to" menu is the accessible path and is required, not optional.
- Dragging only changes `status`; within a column the order stays as the API returns it (newest first).
- Optimistic update with rollback (`onMutate` / `onError` / `onSettled` on the `tasks` query), so a drop
  feels instant. Only the list cache is touched; the single-task cache is invalidated after settle.
- A new `updateTaskStatus(id, status)` service sends `{ status }` only, instead of reusing `updateTask`,
  which requires the full form values.
- The list change itself (`moveTask(tasks, id, status)`) is a pure function so it can be unit-tested
  without rendering.
- "Move to" is a native `<select>` inside the card but outside its link, so it is keyboard- and
  screen-reader-friendly for free and doesn't trigger navigation.
- Drag data uses a custom type (`application/x-task-id`) so foreign drags are ignored.
- No component tests (no React Testing Library in the repo); the UI is checked by hand with the steps in
  each ticket.

## Open questions
- None.

## Tickets

### T1 — Move-task mutation with optimistic update
- **Status:** done
- **Skill:** react-ts
- **Read:** react-ts/testing.md
- **Depends on:** —
- **Goal:** a `useMoveTask()` hook that changes a task's status, updates the board's cache at once and
  rolls back on failure.
- **Where:** `apps/web/features/tasks/task.service.ts` (add `updateTaskStatus`),
  `apps/web/features/tasks/task.board.ts` (new: pure `moveTask`), `apps/web/features/tasks/task.board.test.ts`
  (new), `apps/web/features/tasks/hooks/useTaskMutations.ts` (add `useMoveTask`),
  `apps/web/features/tasks/task.constants.ts` (add `moveError` message).
- **Follow:** `useUpdateTask` in `hooks/useTaskMutations.ts`; services in `task.service.ts`.
- **Constraints:** `updateTaskStatus` sends `{ status }` only. `moveTask` returns a new `TaskListResponse`
  and never mutates its input; an unknown id returns the input unchanged. `useMoveTask` mutation variables
  are `{ id, status }`; `onMutate` cancels `QUERY_KEYS.tasks` queries, snapshots and applies `moveTask`;
  `onError` restores the snapshot; `onSettled` invalidates `QUERY_KEYS.tasks` and `QUERY_KEYS.task(id)`.
- **Out of scope:** any component; `updateTask`/`useUpdateTask` unchanged; `lib/apiClient.ts`.
- **Done when:**
  - [x] `useMoveTask` exported with the behaviour above.
  - [x] Tests in `task.board.test.ts`: moves a task to the new status; leaves other tasks unchanged; does
        not mutate the input; unknown id returns the same data.
  - [x] Type-check, lint and tests pass
- **Stop:** summarise the diff, mark this ticket done, and wait.

### T2 — Drag and drop between columns on the board
- **Status:** in-progress
- **Skill:** react-ts
- **Read:** react-ts/ui.md
- **Depends on:** T1
- **Goal:** cards can be dragged to another column, which highlights while hovered and moves the card on
  drop; failures show the move error.
- **Where:** `apps/web/features/tasks/components/TaskList/TaskList.tsx`,
  `apps/web/features/tasks/components/TaskList/TaskList.module.css`,
  `apps/web/features/tasks/components/TaskBoardPage/TaskBoardPage.tsx`.
- **Follow:** existing `TaskList` structure; `ErrorMessage` from `components/ui/FeedbackMessage` for the
  error.
- **Constraints:** `TaskList` stays presentational: it gets `onMoveTask(id, status)` as a prop;
  `TaskBoardPage` owns `useMoveTask` and shows `TASK_MESSAGES.moveError` when the last move failed. Drag
  data type `application/x-task-id`; `dragover` calls `preventDefault` only for that type; same-column
  drops are ignored. Only the hovered column holds highlight state (one `useState` in `TaskList`). The
  dragged card's link must not navigate.
- **Out of scope:** the "Move to" menu (T3); reordering; touch dragging; design tokens.
- **Done when:**
  - [ ] Acceptance criteria 1–5, 7 and 8 checked by hand on `npm run dev`: drag To Do → In Progress, reload,
        still moved; drop on own column / outside sends no request (Network tab); stop the API and drag →
        card returns and error shows.
  - [ ] Matches the wireframe; loading/empty/error states unchanged.
  - [x] Type-check, lint and tests pass
- **Stop:** summarise the diff, mark this ticket done, and wait.

### T3 — "Move to" menu on each card
- **Status:** in-progress
- **Skill:** react-ts
- **Read:** react-ts/ui.md
- **Depends on:** T2
- **Goal:** keyboard and touch users can move a card to another status from a menu on the card.
- **Where:** `apps/web/features/tasks/components/TaskList/TaskList.tsx`,
  `apps/web/features/tasks/components/TaskList/TaskList.module.css`.
- **Follow:** `TASK_STATUS_OPTIONS` for the options; the `onMoveTask` prop from T2.
- **Constraints:** a native `<select>` with a visible "Move to" label, placed in the card but outside the
  `<Link>`; options are the two other statuses only (plus a placeholder); choosing one calls `onMoveTask`.
- **Out of scope:** a custom dropdown component; changes to `components/ui/`.
- **Done when:**
  - [ ] Acceptance criterion 6 checked by hand: Tab to a card's "Move to", pick "Done" with the keyboard,
        card moves; works at 360px wide.
  - [ ] Clicking the select does not open the task page.
  - [x] Type-check, lint and tests pass
- **Stop:** summarise the diff, mark this ticket done, and wait.

## Changelog
- 2026-12-17 — T2/T3: the card styling moved from the link to the list item, so the "Move to" select can sit in the card outside the link (valid HTML). T2 and T3 stay in-progress until the browser check is done.
