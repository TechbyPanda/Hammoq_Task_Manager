import {
  INITIAL_STOPWATCH_STATE,
  STOPWATCH_TICK_MS,
} from "@/features/stopwatch/stopwatch.constants";
import {
  startStopwatch,
  getElapsedMs,
  stopStopwatch,
} from "@/features/stopwatch/stopwatch.logic";
import { useState, useEffect } from "react";
import type { StopwatchState } from "@/features/stopwatch/stopwatch.types";

// The stopwatch's state and actions, so the page only lays things out (like useCart).
//
// TODO(S5): make it tick. Steps:
//   1. State: the StopwatchState (starts as INITIAL_STOPWATCH_STATE), and `now`, a number that
//      starts at 0. `now` only exists to make React redraw while running.
//   2. isRunning: calculated (is startedAt set?). elapsedMs: getElapsedMs(state, now). Not state.
//   3. start / stop: read Date.now() ONCE into a variable, set `now` to it, and update the state with
//      startStopwatch / stopStopwatch (updater form, like useCart).
//   4. reset: back to INITIAL_STOPWATCH_STATE (it also stops the stopwatch).
//   5. A useEffect that, ONLY while running, starts a setInterval (STOPWATCH_TICK_MS) that sets
//      `now` to Date.now(), and RETURNS a cleanup function that clears that interval.
// Question: what goes wrong if the effect has no cleanup? Try it: Start, Stop, Start, then think
// about how many intervals are now running, and what happens when the user leaves the page.
// Answer: an interval keeps running until someone calls clearInterval, and without a cleanup nobody
// does. Stop would not stop the ticking, and Start, Stop, Start would leave TWO intervals running
// (each extra Start adds one more), so the page redraws more and more often. When the user leaves
// the page the intervals keep running and keep calling setNow on a component that is gone: a memory
// leak. The cleanup is React's "undo": it runs before the effect runs again (isRunning changed) and
// when the component unmounts, so there is never more than one interval, and none after leaving.
//
// TODO(S5): make it tick. Steps:
//   1. State: the StopwatchState (starts as INITIAL_STOPWATCH_STATE), and `now`, a number that
//      starts at 0. `now` only exists to make React redraw while running.
//   2. isRunning: calculated (is startedAt set?). elapsedMs: getElapsedMs(state, now). Not state.
//   3. start / stop: read Date.now() ONCE into a variable, set `now` to it, and update the state with
//      startStopwatch / stopStopwatch (updater form, like useCart).
//   4. reset: back to INITIAL_STOPWATCH_STATE (it also stops the stopwatch).
//   5. A useEffect that, ONLY while running, starts a setInterval (STOPWATCH_TICK_MS) that sets
//      `now` to Date.now(), and RETURNS a cleanup function that clears that interval.
// Question: what goes wrong if the effect has no cleanup? Try it: Start, Stop, Start, then think
// about how many intervals are now running, and what happens when the user leaves the page.
export function useStopwatch() {
  const [state, setState] = useState<StopwatchState>(INITIAL_STOPWATCH_STATE);
  const [now, setNow] = useState(0);

  const isRunning = state.startedAt !== null;
  const elapsedMs = getElapsedMs(state, now);

  const start = () => {
    const time = Date.now();
    setNow(time);
    setState((current) => startStopwatch(current, time));
  };
  const stop = () => {
    const time = Date.now();
    setNow(time);
    setState((current) => stopStopwatch(current, time));
  };
  const reset = () => {
    setState(INITIAL_STOPWATCH_STATE);
    setNow(0);
  };

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    const intervalId = setInterval(() => {
      setNow(Date.now());
    }, STOPWATCH_TICK_MS);

    return () => clearInterval(intervalId);
  }, [isRunning]);

  return { elapsedMs, isRunning, start, stop, reset };
}
