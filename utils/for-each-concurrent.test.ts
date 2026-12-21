import assert from "node:assert/strict";
import test from "node:test";
import { setImmediate } from "node:timers/promises";
import { forEachConcurrent } from "./for-each-concurrent.ts";

test("processes every item once with bounded parallelism", async () => {
  const items = [0, 1, 2, 3, 4];
  const gates = items.map(() => Promise.withResolvers<void>());
  const started: number[] = [];
  const completed: number[] = [];
  let active = 0;
  let peak = 0;

  const run = forEachConcurrent(items, 2, async (item, index) => {
    assert.equal(item, index);
    started.push(item);
    active++;
    peak = Math.max(peak, active);
    await gates[item].promise;
    completed.push(item);
    active--;
  });

  assert.deepEqual(started, [0, 1]);
  gates[1].resolve();
  await setImmediate();
  assert.deepEqual(started, [0, 1, 2]);
  assert.deepEqual(completed, [1]);

  for (const gate of gates) gate.resolve();
  await run;
  assert.equal(peak, 2);
  assert.equal(active, 0);
  assert.deepEqual(completed.sort(), items);
  assert.deepEqual(started, items);
});

test("stops scheduling after failure and waits for active work", async () => {
  const gate = Promise.withResolvers<void>();
  const failure = new Error("Transformation failed");
  const started: number[] = [];
  let finished = false;
  const run = forEachConcurrent([0, 1, 2, 3], 2, async (item) => {
    started.push(item);
    if (item === 0) throw failure;
    await gate.promise;
    finished = true;
  });
  const rejected = assert.rejects(run, (error) => {
    assert.equal(error, failure);
    assert.equal(finished, true);
    return true;
  });

  await setImmediate();
  assert.deepEqual(started, [0, 1]);
  assert.equal(finished, false);
  gate.resolve();
  await rejected;
  assert.deepEqual(started, [0, 1]);
});

test("accepts empty and small batches and rejects invalid limits", async () => {
  const visited: string[] = [];
  const visit = async (item: string) => {
    visited.push(item);
  };
  await forEachConcurrent([], 4, visit);
  await forEachConcurrent(["only"], 4, visit);
  assert.deepEqual(visited, ["only"]);
  for (const limit of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
    await assert.rejects(forEachConcurrent(["invalid"], limit, visit), {
      name: "RangeError",
    });
  }
  assert.deepEqual(visited, ["only"]);
});
