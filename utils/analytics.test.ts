import assert from "node:assert/strict";
import { test } from "node:test";
import { initializeAnalytics, trackEvent } from "../lib/analytics.ts";

test("deferred analytics preserves config and event order without duplicate initialization", () => {
  const previousId = process.env.NEXT_PUBLIC_GA_ID;
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  const browser = { dataLayer: [] as unknown[] };
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: browser,
  });

  try {
    delete process.env.NEXT_PUBLIC_GA_ID;
    trackEvent("disabled_event");
    assert.equal(browser.dataLayer.length, 0);

    process.env.NEXT_PUBLIC_GA_ID = "G-TEST";
    trackEvent("content_navigation", { destination: "/en-us/2025" });
    assert.equal(browser.dataLayer.length, 0);

    initializeAnalytics("G-TEST");
    trackEvent("theme_change", { theme: "dark" });
    // React Strict Mode and remounts must not send duplicate config/pageviews.
    initializeAnalytics("G-TEST");

    const commands = browser.dataLayer.map((entry) =>
      Array.from(entry as IArguments),
    );
    assert.equal(commands[0][0], "js");
    assert.ok(commands[0][1] instanceof Date);
    assert.deepEqual(commands.slice(1), [
      ["config", "G-TEST"],
      ["event", "content_navigation", { destination: "/en-us/2025" }],
      ["event", "theme_change", { theme: "dark" }],
    ]);
  } finally {
    if (previousId === undefined) delete process.env.NEXT_PUBLIC_GA_ID;
    else process.env.NEXT_PUBLIC_GA_ID = previousId;
    if (previousWindow)
      Object.defineProperty(globalThis, "window", previousWindow);
    else Reflect.deleteProperty(globalThis, "window");
  }
});
