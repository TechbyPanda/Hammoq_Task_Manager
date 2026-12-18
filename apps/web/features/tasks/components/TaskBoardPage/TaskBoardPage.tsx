"use client";

import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/Button/Button";
import { ErrorMessage } from "@/components/ui/FeedbackMessage/ErrorMessage";
import { LoadingMessage } from "@/components/ui/FeedbackMessage/LoadingMessage";
import { TaskList } from "@/features/tasks/components/TaskList/TaskList";
import { TaskBoardHeader } from "@/features/tasks/components/TaskBoardHeader/TaskBoardHeader";
import { ROUTES } from "@/constants/routes";
import { TASK_MESSAGES } from "@/features/tasks/task.constants";
import { useTasks } from "@/features/tasks/hooks/useTasks";
import { useMoveTask } from "@/features/tasks/hooks/useTaskMutations";
import type { TaskStatus } from "@/features/tasks/task.types";
import styles from "./TaskBoardPage.module.css";

export function TaskBoardPage() {
  const { data, error, isPending } = useTasks();
  const { mutate: moveTask, isError: moveFailed } = useMoveTask();
  let content: ReactNode;

  const handleMoveTask = (id: string, status: TaskStatus) => moveTask({ id, status });

  if (isPending) {
    content = <LoadingMessage message={TASK_MESSAGES.loadingTasks} />;
  } else if (error || !data) {
    content = <ErrorMessage message={error?.message ?? TASK_MESSAGES.loadError} />;
  } else {
    content = <TaskList onMoveTask={handleMoveTask} tasks={data.items} />;
  }

  return (
    <main className={styles.page}>
      <TaskBoardHeader action={<ButtonLink href={ROUTES.newTask}>Add new task</ButtonLink>} />
      {/* isError resets when the next move starts, so the message clears on a later success. */}
      {moveFailed && <ErrorMessage message={TASK_MESSAGES.moveError} />}
      {content}
    </main>
  );
}
