import { describe, expect, it } from "vitest";
import { runTasks } from "./taskScheduler";

// Tasks that finish only when the test says so. `started` records the order they were started in.
function createTasks(count: number) {
  const started: number[] = [];
  const controls = Array.from({ length: count }, () => Promise.withResolvers<string>());

  // Stops Node warning about a failure that no task has picked up yet.
  controls.forEach(({ promise }) => promise.catch(() => {}));

  const tasks = controls.map(({ promise }, index) => () => {
    started.push(index);
    return promise;
  });

  return {
    tasks,
    started,
    async finish(index: number) {
      controls[index]?.resolve(`result ${index}`);
      await settle();
    },
    async fail(index: number) {
      controls[index]?.reject(new Error(`error ${index}`));
      await settle();
    },
  };
}

// Lets every promise callback that is ready to run, run.
const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

// Returns the promise inside an object: returning it directly would make `await start()` wait for
// the whole run to finish.
async function start(tasks: (() => Promise<string>)[], limit: number) {
  const run = runTasks(tasks, limit);
  run.catch(() => {}); // the test's own expects report the failure
  await settle();
  return { run };
}

describe("runTasks", () => {
  it("rule 1: starts only `limit` tasks at first, in list order", async () => {
    const { tasks, started } = createTasks(5);
    await start(tasks, 2);
    expect(started).toEqual([0, 1]);
  });

  it("rule 1: runs one task at a time when the limit is 1", async () => {
    const { tasks, started, finish } = createTasks(3);
    await start(tasks, 1);
    expect(started).toEqual([0]);
    await finish(0);
    expect(started).toEqual([0, 1]);
  });

  it("rule 2: starts the next task as soon as any running task finishes", async () => {
    const { tasks, started, finish } = createTasks(5);
    await start(tasks, 2);
    await finish(1); // task 0 is still running
    expect(started).toEqual([0, 1, 2]);
    await finish(2);
    expect(started).toEqual([0, 1, 2, 3]);
  });

  it("rule 3: returns results in list order, not finishing order", async () => {
    const { tasks, finish } = createTasks(3);
    const { run } = await start(tasks, 3);
    await finish(2);
    await finish(0);
    await finish(1);
    expect(await run).toEqual([
      { status: "success", value: "result 0" },
      { status: "success", value: "result 1" },
      { status: "success", value: "result 2" },
    ]);
  });

  it("rule 4: records a failed task and still runs the rest", async () => {
    const { tasks, started, finish, fail } = createTasks(3);
    const { run } = await start(tasks, 1);
    await fail(0);
    await finish(1);
    await finish(2);
    expect(started).toEqual([0, 1, 2]);
    expect(await run).toEqual([
      { status: "failed", error: new Error("error 0") },
      { status: "success", value: "result 1" },
      { status: "success", value: "result 2" },
    ]);
  });

  it("rule 5: returns an empty list when there are no tasks", async () => {
    expect(await runTasks([], 3)).toEqual([]);
  });

  it("rule 5: works when the limit is bigger than the number of tasks", async () => {
    const { tasks, started, finish } = createTasks(2);
    const { run } = await start(tasks, 10);
    expect(started).toEqual([0, 1]);
    await finish(0);
    await finish(1);
    expect(await run).toHaveLength(2);
  });

  it.each([0, -1, 1.5, NaN])("rule 6: rejects a limit of %s and starts nothing", async (limit) => {
    const { tasks, started } = createTasks(2);
    await expect(runTasks(tasks, limit)).rejects.toThrow(RangeError);
    expect(started).toEqual([]);
  });
});
