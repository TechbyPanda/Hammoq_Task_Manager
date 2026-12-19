import { describe, expect, it } from "vitest";
import { INITIAL_STOPWATCH_STATE } from "./stopwatch.constants";
import {
  formatDuration,
  getElapsedMs,
  startStopwatch,
  stopStopwatch,
} from "./stopwatch.logic";
import type { StopwatchState } from "./stopwatch.types";

describe("getElapsedMs", () => {
  it("is 0 for a stopwatch that never started", () => {
    expect(getElapsedMs(INITIAL_STOPWATCH_STATE, 5_000)).toBe(0);
  });

  it("is the accumulated time when stopped, whatever the time is now", () => {
    expect(
      getElapsedMs({ startedAt: null, accumulatedMs: 4_200 }, 99_999),
    ).toBe(4_200);
  });

  it("adds the current run when running", () => {
    expect(
      getElapsedMs({ startedAt: 10_000, accumulatedMs: 4_200 }, 12_500),
    ).toBe(6_700);
  });

  it("counts a run that started at timestamp 0", () => {
    expect(getElapsedMs({ startedAt: 0, accumulatedMs: 0 }, 1_500)).toBe(1_500);
  });
});

describe("startStopwatch", () => {
  it("starts at the given time and keeps earlier time", () => {
    const paused: StopwatchState = { startedAt: null, accumulatedMs: 3_000 };

    expect(startStopwatch(paused, 20_000)).toEqual({
      startedAt: 20_000,
      accumulatedMs: 3_000,
    });
  });

  it("changes nothing when already running", () => {
    const running: StopwatchState = { startedAt: 10_000, accumulatedMs: 0 };

    expect(startStopwatch(running, 15_000)).toBe(running);
  });

  it("does not change the state it was given", () => {
    const paused: StopwatchState = { startedAt: null, accumulatedMs: 3_000 };

    startStopwatch(paused, 20_000);

    expect(paused).toEqual({ startedAt: null, accumulatedMs: 3_000 });
  });
});

describe("stopStopwatch", () => {
  it("stops and adds the current run to the accumulated time", () => {
    const running: StopwatchState = { startedAt: 10_000, accumulatedMs: 3_000 };

    expect(stopStopwatch(running, 12_000)).toEqual({
      startedAt: null,
      accumulatedMs: 5_000,
    });
  });

  it("changes nothing when already stopped", () => {
    const paused: StopwatchState = { startedAt: null, accumulatedMs: 3_000 };

    expect(stopStopwatch(paused, 50_000)).toBe(paused);
  });

  it("resumes from where it stopped (start, stop, start, stop)", () => {
    let state = startStopwatch(INITIAL_STOPWATCH_STATE, 1_000);
    state = stopStopwatch(state, 3_000); // ran 2s
    state = startStopwatch(state, 10_000); // 7s paused: must not count
    state = stopStopwatch(state, 11_500); // ran 1.5s

    expect(getElapsedMs(state, 99_000)).toBe(3_500);
  });
});

describe("formatDuration", () => {
  it.each([
    [0, "00:00.00"],
    [1_234, "00:01.23"],
    [59_999, "00:59.99"],
    [61_230, "01:01.23"],
    [3_599_990, "59:59.99"],
    [3_600_000, "1:00:00.00"],
    [3_723_450, "1:02:03.45"],
  ])("formats %i ms as %s", (ms, expected) => {
    expect(formatDuration(ms)).toBe(expected);
  });

  it("rounds down instead of up", () => {
    expect(formatDuration(1_239)).toBe("00:01.23");
  });

  it("shows a negative time as zero", () => {
    expect(formatDuration(-500)).toBe("00:00.00");
  });
});
