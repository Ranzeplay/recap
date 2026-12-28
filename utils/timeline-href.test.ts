import assert from "node:assert/strict";
import test from "node:test";
import { timelineEventHref } from "./timeline-href.ts";

test("bare and empty fragments navigate to the top of the article", () => {
  for (const fragment of ["#", ""]) {
    assert.equal(
      timelineEventHref("zh-cn", 2026, "ep3", fragment),
      "/zh-cn/2026/ep3#top",
    );
  }
});

test("named fragments work with or without a leading hash", () => {
  for (const fragment of ["passover-japan-travel", "#passover-japan-travel"]) {
    assert.equal(
      timelineEventHref("en-us", 2026, "ep1", fragment),
      "/en-us/2026/ep1#passover-japan-travel",
    );
  }
  assert.equal(
    timelineEventHref("zh-cn", 2026, "ep1", "寒假"),
    "/zh-cn/2026/ep1#寒假",
  );
});
