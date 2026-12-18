import { useMutation, useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/constants/queryKeys";
import { moveTask } from "@/features/tasks/task.board";
import {
  createTask,
  deleteTask,
  updateTask,
  updateTaskStatus,
} from "@/features/tasks/task.service";
import type { TaskFormValues, TaskListResponse, TaskStatus } from "@/features/tasks/task.types";

// Each mutation refreshes the task list afterwards so the board never shows stale data.

export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTask,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tasks }),
  });
}

export function useUpdateTask(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: TaskFormValues) => updateTask(id, values),
    onSuccess: (task) => {
      queryClient.setQueryData(QUERY_KEYS.task(id), task);
      return queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tasks });
    },
  });
}

type MoveTaskVariables = { id: string; status: TaskStatus };

// Optimistic: the card moves on drop, before the API answers, and moves back if saving fails.
export function useMoveTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: MoveTaskVariables) => updateTaskStatus(id, status),
    onMutate: async ({ id, status }) => {
      // An in-flight refetch would overwrite the optimistic move with the old status.
      await queryClient.cancelQueries({ queryKey: QUERY_KEYS.tasks });
      const previous = queryClient.getQueryData<TaskListResponse>(QUERY_KEYS.tasks);
      if (previous) queryClient.setQueryData(QUERY_KEYS.tasks, moveTask(previous, id, status));
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(QUERY_KEYS.tasks, context.previous);
    },
    onSettled: (_data, _error, { id }) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tasks }),
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.task(id) }),
      ]),
  });
}

export function useDeleteTask(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => deleteTask(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tasks }),
  });
}
