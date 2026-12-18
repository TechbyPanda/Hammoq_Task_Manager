import { describe, expect, it } from "vitest";
import {
  findOptionByFirstLetter,
  moveActiveIndex,
} from "./selectField.keyboard";

describe("moveActiveIndex", () => {
  it("moves down and up by one", () => {
    expect(moveActiveIndex("ArrowDown", 1, 4)).toBe(2);
    expect(moveActiveIndex("ArrowUp", 1, 4)).toBe(0);
  });

  it("stops at the ends instead of wrapping", () => {
    expect(moveActiveIndex("ArrowDown", 3, 4)).toBe(3);
    expect(moveActiveIndex("ArrowUp", 0, 4)).toBe(0);
  });

  it("jumps to the first and last option", () => {
    expect(moveActiveIndex("Home", 2, 4)).toBe(0);
    expect(moveActiveIndex("End", 0, 4)).toBe(3);
  });

  it("starts at the first option when nothing is highlighted", () => {
    expect(moveActiveIndex("ArrowDown", -1, 4)).toBe(0);
    expect(moveActiveIndex("ArrowUp", -1, 4)).toBe(0);
  });

  it("returns -1 when there are no options", () => {
    expect(moveActiveIndex("ArrowDown", 0, 0)).toBe(-1);
  });
});

describe("findOptionByFirstLetter", () => {
  const labels = ["All categories", "Books", "Clothing", "Bags"];

  it("finds the next label starting with the letter, ignoring case", () => {
    expect(findOptionByFirstLetter(labels, 0, "c")).toBe(2);
  });

  it("cycles through matches when the same letter is pressed again", () => {
    expect(findOptionByFirstLetter(labels, 1, "b")).toBe(3);
    expect(findOptionByFirstLetter(labels, 3, "B")).toBe(1);
  });

  it("returns -1 when nothing matches", () => {
    expect(findOptionByFirstLetter(labels, 0, "z")).toBe(-1);
  });
});
