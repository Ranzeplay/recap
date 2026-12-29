import assert from "node:assert/strict";
import test from "node:test";
import { parseCommitHistory } from "./git.ts";

test("commit parsing preserves IDs, timestamps and Unicode first lines", () => {
  const commits = [
    {
      id: "a".repeat(40),
      time: "2026-12-24T10:45:39+08:00",
      message: "修复链接",
    },
    {
      id: "b".repeat(40),
      time: "2026-12-23T12:00:00Z",
      message: "Initial commit",
    },
  ];
  const log = [
    commits[0].id,
    commits[0].time,
    "修复链接  \n\nDetails with | and <markup>.\n",
    commits[1].id,
    commits[1].time,
    "Initial commit\n",
    "",
  ].join("\0");
  assert.deepEqual(parseCommitHistory(log), commits);
});

for (const log of ["", "id\0timestamp"]) {
  test(`commit parsing ignores incomplete input ${JSON.stringify(log)}`, () => {
    assert.deepEqual(parseCommitHistory(log), []);
  });
}
