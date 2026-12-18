"use client";

import Link from "next/link";
import { useState, type ChangeEvent, type DragEvent } from "react";
import { ROUTES } from "@/constants/routes";
import {
  TASK_DRAG_TYPE,
  TASK_MOVE_LABELS,
  TASK_STATUS_OPTIONS,
} from "@/features/tasks/task.constants";
import type { Task, TaskStatus } from "@/features/tasks/task.types";
import styles from "./TaskList.module.css";

type TaskListProps = {
  tasks: Task[];
  onMoveTask: (id: string, status: TaskStatus) => void;
};

// dataTransfer can't be read during dragover, so the dragged task lives in state for the highlight.
type DragState = { id: string; from: TaskStatus; over: TaskStatus | null };

const isTaskDrag = (event: DragEvent) => event.dataTransfer.types.includes(TASK_DRAG_TYPE);

export function TaskList({ tasks, onMoveTask }: TaskListProps) {
  const [drag, setDrag] = useState<DragState | null>(null);

  const handleDragStart = (event: DragEvent<HTMLLIElement>, task: Task) => {
    event.dataTransfer.setData(TASK_DRAG_TYPE, task._id);
    event.dataTransfer.effectAllowed = "move";
    setDrag({ id: task._id, from: task.status, over: null });
  };

  // Covers drop, Esc and dropping outside any column.
  const handleDragEnd = () => setDrag(null);

  const handleDragOver = (event: DragEvent<HTMLElement>, status: TaskStatus) => {
    // Not calling preventDefault leaves the column a non-drop target: own column and foreign drags do nothing.
    if (!drag || drag.from === status || !isTaskDrag(event)) return;

    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    if (drag.over !== status) setDrag({ ...drag, over: status });
  };

  const handleDragLeave = (event: DragEvent<HTMLElement>) => {
    // dragleave also fires when moving onto a child card; only clear when leaving the column itself.
    if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
    if (drag?.over) setDrag({ ...drag, over: null });
  };

  const handleDrop = (event: DragEvent<HTMLElement>, status: TaskStatus) => {
    event.preventDefault();
    const id = event.dataTransfer.getData(TASK_DRAG_TYPE);
    setDrag(null);
    if (id) onMoveTask(id, status);
  };

  const handleMoveSelect = (event: ChangeEvent<HTMLSelectElement>, id: string) => {
    const option = TASK_STATUS_OPTIONS.find(({ value }) => value === event.target.value);
    if (option) onMoveTask(id, option.value);
  };

  return (
    <section className={styles.board} aria-label="Tasks by status">
      {TASK_STATUS_OPTIONS.map((column) => {
        const columnTasks = tasks.filter((task) => task.status === column.value);
        const isDropTarget = drag?.over === column.value;

        return (
          <section
            className={isDropTarget ? `${styles.column} ${styles.dropTarget}` : styles.column}
            key={column.value}
            aria-labelledby={`column-${column.value}`}
            onDragLeave={handleDragLeave}
            onDragOver={(event) => handleDragOver(event, column.value)}
            onDrop={(event) => handleDrop(event, column.value)}
          >
            <header className={styles.columnHeader}>
              <h2 className={styles.columnTitle} id={`column-${column.value}`}>
                <span
                  className={`${styles.statusDot} ${styles[column.value]}`}
                  aria-hidden="true"
                />
                {column.label}
              </h2>
              <span className={styles.count} aria-label={`${columnTasks.length} tasks`}>
                {columnTasks.length}
              </span>
            </header>
            <ul className={styles.taskList}>
              {columnTasks.length > 0 ? (
                columnTasks.map((task) => {
                  const moveId = `move-${task._id}`;

                  return (
                    <li
                      className={
                        drag?.id === task._id ? `${styles.taskCard} ${styles.dragging}` : styles.taskCard
                      }
                      draggable
                      key={task._id}
                      onDragEnd={handleDragEnd}
                      onDragStart={(event) => handleDragStart(event, task)}
                    >
                      {/* draggable={false}: the card is dragged, not the link's URL. */}
                      <Link className={styles.taskLink} draggable={false} href={ROUTES.task(task._id)}>
                        <h3 className={styles.taskTitle}>{task.title}</h3>
                        {task.description && (
                          <p className={styles.taskDescription}>{task.description}</p>
                        )}
                      </Link>
                      <div className={styles.moveControl}>
                        <label className={styles.moveLabel} htmlFor={moveId}>
                          {TASK_MOVE_LABELS.label}
                        </label>
                        <select
                          className={styles.moveSelect}
                          id={moveId}
                          onChange={(event) => handleMoveSelect(event, task._id)}
                          value=""
                        >
                          <option disabled value="">
                            {TASK_MOVE_LABELS.placeholder}
                          </option>
                          {TASK_STATUS_OPTIONS.filter(({ value }) => value !== task.status).map(
                            ({ value, label }) => (
                              <option key={value} value={value}>
                                {label}
                              </option>
                            ),
                          )}
                        </select>
                      </div>
                    </li>
                  );
                })
              ) : (
                <li className={styles.emptyState}>No tasks here</li>
              )}
            </ul>
          </section>
        );
      })}
    </section>
  );
}
