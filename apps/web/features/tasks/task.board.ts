import type { TaskListResponse, TaskStatus } from "./task.types";

// Pure so the board's optimistic update (and its rollback) can be unit-tested without React Query.
export function moveTask(data: TaskListResponse, id: string, status: TaskStatus): TaskListResponse {
  if (!data.items.some((task) => task._id === id)) return data;

  return {
    ...data,
    items: data.items.map((task) => (task._id === id ? { ...task, status } : task)),
  };
}
