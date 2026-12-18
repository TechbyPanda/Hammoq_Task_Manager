import { describe, expect, it } from "vitest";
import { moveTask } from "./task.board";
import type { Task, TaskListResponse } from "./task.types";

const makeTask = (id: string, status: Task["status"]): Task => ({
  _id: id,
  title: `Task ${id}`,
  status,
  createdAt: "2026-12-17T00:00:00.000Z",
  updatedAt: "2026-12-17T00:00:00.000Z",
});

const board: TaskListResponse = {
  items: [makeTask("a", "todo"), makeTask("b", "in-progress"), makeTask("c", "done")],
};

describe("moveTask", () => {
  it("gives the moved task its new status", () => {
    const result = moveTask(board, "a", "done");

    expect(result.items.find((task) => task._id === "a")?.status).toBe("done");
  });

  it("leaves the other tasks unchanged", () => {
    const result = moveTask(board, "a", "done");

    expect(result.items[1]).toBe(board.items[1]);
    expect(result.items[2]).toBe(board.items[2]);
  });

  it("does not mutate the data it was given", () => {
    moveTask(board, "a", "done");

    expect(board.items[0]?.status).toBe("todo");
  });

  it("returns the same data when the id is unknown", () => {
    const result = moveTask(board, "missing", "done");

    expect(result).toBe(board);
  });
});
