import assert from "node:assert/strict";
import test from "node:test";
import { timelineEventHref } from "./timeline-href.ts";

for (const [locale, fragment, expected] of [
  ["zh-cn", "#", "/zh-cn/2026/ep1#top"],
  ["zh-cn", "", "/zh-cn/2026/ep1#top"],
  ["en-us", "japan", "/en-us/2026/ep1#japan"],
  ["en-us", "#japan", "/en-us/2026/ep1#japan"],
  ["zh-cn", "寒假", "/zh-cn/2026/ep1#寒假"],
] as const) {
  test(`timeline URL for ${locale} fragment ${JSON.stringify(fragment)}`, () => {
    assert.equal(timelineEventHref(locale, 2026, "ep1", fragment), expected);
  });
}
