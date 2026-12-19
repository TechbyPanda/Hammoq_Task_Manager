import type { StopwatchState } from "./stopwatch.types";

export const INITIAL_STOPWATCH_STATE: StopwatchState = {
  startedAt: null,
  accumulatedMs: 0,
};

// How often the display redraws while running. The time itself comes from timestamps, so this only
// affects how smooth the numbers look, never how accurate they are.
export const STOPWATCH_TICK_MS = 50;

export const STOPWATCH_MESSAGES = {
  title: "Stopwatch",
  start: "Start",
  stop: "Stop",
  reset: "Reset",
  running: "Running",
  stopped: "Stopped",
} as const;
