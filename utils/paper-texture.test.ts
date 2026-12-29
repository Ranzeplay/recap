import assert from "node:assert/strict";
import test from "node:test";
import { createPaperLines } from "./paper-texture.ts";

test("paper texture is deterministic, finite, and bounded on large screens", () => {
  const lines = createPaperLines(1280, 720);
  assert.deepEqual(lines, createPaperLines(1280, 720));
  assert.ok(lines.length > 3000);
  for (const line of lines) {
    assert.ok(Object.values(line).every(Number.isFinite));
    assert.ok(line.opacity > 0 && line.opacity <= 1);
    assert.ok(line.weight > 0);
  }
  assert.ok(createPaperLines(7680, 4320).length < 80000);
  assert.deepEqual(createPaperLines(0, 720), []);
  assert.deepEqual(createPaperLines(1280, -1), []);
});
