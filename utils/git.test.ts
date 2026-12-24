import assert from "node:assert/strict";
import test from "node:test";
import { parseCommitHistory } from "./git.ts";

test("commit history keeps only the first message line, preserving Unicode and timestamps", () => {
  assert.deepEqual(
    parseCommitHistory(
      "abcdef0123456789abcdef0123456789abcdef01\0" +
        "2026-12-24T10:45:39+08:00\0修复链接\n\nDetails with quotes, | and <markup>.\n\0" +
        "123456789abcdef0123456789abcdef012345678\0" +
        "2026-12-23T12:00:00Z\0Initial commit\n\0",
    ),
    [
      {
        id: "abcdef0123456789abcdef0123456789abcdef01",
        time: "2026-12-24T10:45:39+08:00",
        message: "修复链接",
      },
      {
        id: "123456789abcdef0123456789abcdef012345678",
        time: "2026-12-23T12:00:00Z",
        message: "Initial commit",
      },
    ],
  );
  assert.deepEqual(parseCommitHistory(""), []);
});
