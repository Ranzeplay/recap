import assert from "node:assert/strict";
import test from "node:test";
import { eventsByMonth } from "./timeline-months.ts";

const event = {
  slug: "ep3",
  fragment: "#",
  category: "主线",
  title: "大三是一种现象",
  beginMonth: 10,
  endMonth: 12,
};

test("timeline spans include both boundary months", () => {
  assert.deepEqual(eventsByMonth([event]), [
    [],
    [],
    [],
    [],
    [],
    [],
    [],
    [],
    [],
    [event],
    [event],
    [event],
  ]);
});

for (const endMonth of [undefined, 10, 0, 9, 13, 10.5, Number.NaN]) {
  test(`timeline end month ${endMonth} keeps a single October entry`, () => {
    const single = { ...event, endMonth };
    assert.deepEqual(eventsByMonth([single]), [
      [],
      [],
      [],
      [],
      [],
      [],
      [],
      [],
      [],
      [single],
      [],
      [],
    ]);
  });
}

test("timeline deduplicates destinations while retaining distinct entries in order", () => {
  const duplicate = { ...event, beginMonth: 11, endMonth: 11 };
  const distinct = [
    { ...event, category: "旅行" },
    { ...event, fragment: "other" },
    { ...event, slug: "ep2" },
    { ...event, title: "Other title" },
  ];
  const expected = [event, ...distinct];
  assert.deepEqual(eventsByMonth([event, duplicate, ...distinct]), [
    [],
    [],
    [],
    [],
    [],
    [],
    [],
    [],
    [],
    expected,
    expected,
    expected,
  ]);
});

for (const beginMonth of [0, 1.5, 13, Number.NaN]) {
  test(`timeline skips invalid start month ${beginMonth}`, () => {
    assert.deepEqual(
      eventsByMonth([{ ...event, beginMonth }]),
      Array.from({ length: 12 }, () => []),
    );
  });
}
