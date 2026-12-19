import type { StopwatchState } from "./stopwatch.types";

// All pure: `now` is passed in instead of calling Date.now() here, so tests can use fixed times.

// TODO(S1): how many milliseconds have passed in total?
//   - Stopped (startedAt is null): just accumulatedMs.
//   - Running: accumulatedMs plus the time since startedAt.
// Question: one test starts the stopwatch at startedAt = 0. Why would `state.startedAt ? … : …` get
// that test wrong? (Your focus area from exercises 02 and 03.)
// Answer: 0 is falsy. With `state.startedAt ? … : …`, a run that started at timestamp 0 looks
// "stopped", so the function returns only accumulatedMs (0) instead of 1500. Checking
// `=== null` asks the real question ("is there a current run?") and treats 0 as a real time.
export function getElapsedMs(state: StopwatchState, now: number): number {
  if (state.startedAt === null) {
    return state.accumulatedMs;
  }

  return state.accumulatedMs + (now - state.startedAt);
}

// TODO(S2): start (or resume) the stopwatch at `now`.
//   - Already running: return the SAME state object, unchanged (pressing Start twice changes nothing).
//   - Stopped: a new state that started at `now` and keeps accumulatedMs.
export function startStopwatch(
  state: StopwatchState,
  now: number,
): StopwatchState {
  if (state.startedAt !== null) {
    return state;
  }

  return { ...state, startedAt: now };
}

// TODO(S3): stop (pause) the stopwatch at `now`.
//   - Not running: return the SAME state object, unchanged.
//   - Running: a new stopped state whose accumulatedMs includes this run. (Which function above
//     already works that out?)
// Question: why do we add this run into accumulatedMs instead of just setting startedAt to null?
// Answer: startedAt is the only record of when this run began. If we only set it to null, the time
// of this run would be lost: after Start (at 1000) and Stop (at 3000) the display would show 0, not
// 2 seconds. Saving the run into accumulatedMs ("banking" it) is what lets Start resume from where
// it stopped. getElapsedMs already works out that total, so we reuse it instead of repeating it.
export function stopStopwatch(
  state: StopwatchState,
  now: number,
): StopwatchState {
  if (state.startedAt === null) {
    return state;
  }

  // Return the new object directly: reassigning the `state` parameter reads like changing it in place.
  return { startedAt: null, accumulatedMs: getElapsedMs(state, now) };
}

// TODO(S4): format milliseconds for the display.
//   - Under an hour: "mm:ss.cc" (minutes, seconds, hundredths), e.g. 61_230 -> "01:01.23".
//   - An hour or more: "h:mm:ss.cc", e.g. 3_723_450 -> "1:02:03.45".
//   - Always round DOWN (a stopwatch never shows time that hasn't passed yet). Negative -> as 0.
// Tools: Math.floor, the % (remainder) operator, and String(n).padStart(2, "0").
// Note: a negative time becomes 0 with Math.max instead of reassigning `ms`, and pad() replaces
// five copies of .toString().padStart(2, "0") (one missed copy was this exercise's S4 bug).
function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function formatDuration(rawMs: number): string {
  const ms = Math.max(0, rawMs);
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const hundredths = Math.floor((ms % 1000) / 10);

  if (hours > 0) {
    return `${hours}:${pad(minutes)}:${pad(seconds)}.${pad(hundredths)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}.${pad(hundredths)}`;
}
