import type { TaskStatus } from "./task.types";

export const TASK_STATUS_OPTIONS: ReadonlyArray<{ value: TaskStatus; label: string }> = [
  { value: "todo", label: "To Do" },
  { value: "in-progress", label: "In Progress" },
  { value: "done", label: "Done" },
];

// Custom drag data type, so text or links dragged in from elsewhere are never treated as a task.
export const TASK_DRAG_TYPE = "application/x-task-id";

export const TASK_MOVE_LABELS = {
  label: "Move to",
  placeholder: "Choose status",
} as const;

// Same limits as the backend validator, so the browser catches them first.
export const TASK_TITLE_MAX_LENGTH = 200;
export const TASK_DESCRIPTION_MAX_LENGTH = 2000;

export const TASK_MESSAGES = {
  loadingTasks: "Loading tasks…",
  loadingTask: "Loading task…",
  loadError: "Task could not be loaded.",
  confirmDelete: "Delete this task? This cannot be undone.",
  moveError: "Task could not be moved. Please try again.",
} as const;
