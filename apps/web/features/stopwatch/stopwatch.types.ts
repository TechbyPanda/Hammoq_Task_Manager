// The stopwatch stores TIMESTAMPS, not a counter. The elapsed time is always calculated from these,
// so it stays correct even when the browser slows timers down in a background tab.
export type StopwatchState = {
  // When the current run started (Date.now() milliseconds), or null when stopped.
  startedAt: number | null;
  // Time from earlier runs, added up each time Stop is pressed.
  accumulatedMs: number;
};
