"use client";

import { Button } from "@/components/ui/Button/Button";
import { useStopwatch } from "@/features/stopwatch/hooks/useStopwatch";
import { STOPWATCH_MESSAGES } from "@/features/stopwatch/stopwatch.constants";
import { formatDuration } from "@/features/stopwatch/stopwatch.logic";
import styles from "./StopwatchPage.module.css";

export function StopwatchPage() {
  const { elapsedMs, isRunning, start, stop, reset } = useStopwatch();

  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <h1 className={styles.title}>{STOPWATCH_MESSAGES.title}</h1>

        <p className={styles.status}>
          <span
            className={`${styles.dot} ${isRunning ? styles.dotRunning : ""}`}
          />
          {isRunning ? STOPWATCH_MESSAGES.running : STOPWATCH_MESSAGES.stopped}
        </p>

        {/* role="timer": screen readers know it changes, but don't announce it every 50 ms. */}
        <p className={styles.display} role="timer">
          {formatDuration(elapsedMs)}
        </p>

        <div className={styles.actions}>
          {/* Worked example: Start is disabled while the stopwatch is running. */}
          <Button disabled={isRunning} onClick={start} type="button">
            {STOPWATCH_MESSAGES.start}
          </Button>

          {/*
            TODO(S6): add the Stop and Reset buttons, following Start.
              - Stop: variant="secondary", disabled when the stopwatch is NOT running.
              - Reset: variant="danger", disabled when there is nothing to reset (not running AND
                the elapsed time is 0).
            Question: why disable buttons instead of hiding them? (Think about the layout jumping,
            and about a keyboard user whose focused button suddenly disappears.)
            Answer: a hidden button makes the other buttons jump to new places, so the user's mouse
            lands on the wrong one. A keyboard or screen-reader user who has focus on a button that
            disappears loses their place on the page. A disabled button stays where it is and still
            tells everyone the action exists, it just isn't possible right now.
          */}

          <Button
            variant="secondary"
            disabled={!isRunning}
            onClick={stop}
            type="button"
          >
            {STOPWATCH_MESSAGES.stop}
          </Button>

          <Button
            variant="danger"
            disabled={!isRunning && elapsedMs === 0}
            onClick={reset}
            type="button"
          >
            {STOPWATCH_MESSAGES.reset}
          </Button>
        </div>
      </section>
    </main>
  );
}
