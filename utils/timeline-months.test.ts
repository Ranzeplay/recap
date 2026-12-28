import assert from "node:assert/strict";
import test from "node:test";
import { eventsByMonth } from "./timeline-months.ts";

const event = {
  slug: "ep3",
  fragment: "#",
  category: "主线",
  title: "大三是一种现象",
  year: 2026,
  beginMonth: 10,
  beginDay: 13,
  endMonth: 12,
  endDay: 31,
};

test("an event spanning October through December appears in all three months", () => {
  const months = eventsByMonth([event]);
  assert.deepEqual(
    months.map((entries) => entries.length),
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1],
  );
  for (const month of [10, 11, 12])
    assert.deepEqual(months[month - 1], [event]);
});

test("events without an end month and same-month events appear once", () => {
  const noEnd = {
    ...event,
    title: "single",
    beginMonth: 2,
    endMonth: undefined,
  };
  const sameMonth = { ...event, title: "same", beginMonth: 3, endMonth: 3 };
  const months = eventsByMonth([noEnd, sameMonth]);
  assert.deepEqual(months[1], [noEnd]);
  assert.deepEqual(months[2], [sameMonth]);
  assert.equal(months.flat().length, 2);
});

test("duplicate entries for the same destination are merged, distinct categories and destinations stay visible", () => {
  const duplicate = { ...event, beginMonth: 11, endMonth: 11 };
  const category = { ...event, category: "旅行" };
  const destination = { ...event, fragment: "other" };
  const months = eventsByMonth([event, duplicate, category, destination]);
  assert.deepEqual(months[10], [event, category, destination]);
  assert.deepEqual(months[9], [event, category, destination]);
});

test("invalid end months leave events in their start month", () => {
  for (const endMonth of [0, 9, 13]) {
    const months = eventsByMonth([{ ...event, endMonth }]);
    assert.deepEqual(
      months.map((entries) => entries.length),
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0],
    );
  }
});

test("events with an invalid start month do not appear", () => {
  for (const beginMonth of [0, 1.5, 13]) {
    assert.equal(eventsByMonth([{ ...event, beginMonth }]).flat().length, 0);
  }
});
