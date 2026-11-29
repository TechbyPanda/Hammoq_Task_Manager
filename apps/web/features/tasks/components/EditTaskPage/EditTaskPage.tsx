"use client";

import { useRouter } from "next/navigation";
import { ErrorMessage } from "@/components/ui/FeedbackMessage/ErrorMessage";
import { LoadingMessage } from "@/components/ui/FeedbackMessage/LoadingMessage";
import { TaskFormPage, TaskFormStatus } from "@/features/tasks/components/TaskFormPage/TaskFormPage";
import { ROUTES } from "@/constants/routes";
import { TASK_MESSAGES } from "@/features/tasks/task.constants";
import { useTask } from "@/features/tasks/hooks/useTask";
import { useUpdateTask } from "@/features/tasks/hooks/useTaskMutations";
import type { TaskFormValues } from "@/features/tasks/task.types";

export function EditTaskPage({ taskId }: { taskId: string }) {
  const router = useRouter();
  const { data: task, error, isPending } = useTask(taskId);
  const updateMutation = useUpdateTask(taskId);

  const handleUpdate = (values: TaskFormValues) => {
    updateMutation.mutate(values, { onSuccess: () => router.push(ROUTES.task(taskId)) });
  };

  if (isPending) {
    return (
      <TaskFormStatus backHref={ROUTES.task(taskId)}>
        <LoadingMessage message={TASK_MESSAGES.loadingTask} />
      </TaskFormStatus>
    );
  }

  if (error || !task) {
    return (
      <TaskFormStatus backHref={ROUTES.home}>
        <ErrorMessage message={error?.message ?? TASK_MESSAGES.loadError} />
      </TaskFormStatus>
    );
  }

  return (
    <TaskFormPage
      backHref={ROUTES.home}
      description="Update the details for this task."
      errorMessage={updateMutation.error?.message}
      initialValues={task}
      isSubmitting={updateMutation.isPending}
      onSubmit={handleUpdate}
      submitLabel="Save changes"
      taskId={task._id}
      title="Edit task"
    />
  );
}
