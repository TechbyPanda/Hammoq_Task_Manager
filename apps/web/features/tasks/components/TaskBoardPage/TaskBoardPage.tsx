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
import styles from "./TaskBoardPage.module.css";

export function TaskBoardPage() {
  const { data, error, isPending } = useTasks();
  let content: ReactNode;

  if (isPending) {
    content = <LoadingMessage message={TASK_MESSAGES.loadingTasks} />;
  } else if (error || !data) {
    content = <ErrorMessage message={error?.message ?? TASK_MESSAGES.loadError} />;
  } else {
    content = <TaskList tasks={data.items} />;
  }

  return (
    <main className={styles.page}>
      <TaskBoardHeader action={<ButtonLink href={ROUTES.newTask}>Add new task</ButtonLink>} />
      {content}
    </main>
  );
}
