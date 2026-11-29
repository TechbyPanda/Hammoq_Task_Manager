import { describe, expect, it } from "vitest";
import { isDuplicateEmailError, toPublicUser } from "./user.service.js";

describe("toPublicUser", () => {
  it("returns only public fields, never the password hash", () => {
    const record = {
      _id: "user-1",
      name: "Jane",
      email: "jane@example.com",
      passwordHash: "$2b$10$hash",
      createdAt: new Date("2026-01-01"),
      updatedAt: new Date("2026-01-02"),
    };

    const user = toPublicUser(record);

    expect(user).toEqual({
      _id: "user-1",
      name: "Jane",
      email: "jane@example.com",
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
    expect(user).not.toHaveProperty("passwordHash");
  });
});

describe("isDuplicateEmailError", () => {
  it("recognises Mongo's duplicate-key error", () => {
    expect(isDuplicateEmailError({ code: 11000 })).toBe(true);
  });

  it("ignores other errors", () => {
    expect(isDuplicateEmailError(new Error("connection lost"))).toBe(false);
  });
});
