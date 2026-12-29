import assert from "node:assert/strict";
import test from "node:test";
import { getBrowserLinkPreview } from "./browser-link-preview.ts";
import { htmlResponse } from "./test-helpers.ts";

test("browser previews share pending and completed requests", async (t) => {
  const href = "https://browser-success.test/article";
  const requests: string[] = [];
  t.mock.method(
    globalThis,
    "fetch",
    async (input: RequestInfo | URL, options?: RequestInit) => {
      const url = String(input);
      requests.push(url);
      assert.equal(options?.cache, "no-store");
      assert.equal(options?.credentials, "omit");
      if (url === href)
        return htmlResponse(
          '<head><title>Recovered &amp; decoded</title><meta name="description" content="A description"><link rel="icon" href="./icon.png"></head>',
          "https://browser-success.test/redirected/article",
        );
      assert.equal(url, "https://browser-success.test/redirected/icon.png");
      return new Response(new Uint8Array([137, 80, 78, 71]), {
        headers: { "content-type": "image/png" },
      });
    },
  );
  const first = getBrowserLinkPreview(href);
  assert.equal(getBrowserLinkPreview(href), first);
  assert.deepEqual(await first, {
    metadata: {
      title: "Recovered & decoded",
      description: "A description",
      favicon: "./icon.png",
      pageUrl: "https://browser-success.test/redirected/article",
    },
    favicon: "data:image/png;base64,iVBORw==",
  });
  assert.equal(getBrowserLinkPreview(href), first);
  assert.deepEqual(requests, [
    href,
    "https://browser-success.test/redirected/icon.png",
  ]);
});

test("failed browser previews can retry", async (t) => {
  const href = "https://browser-retry.test/article";
  let offline = true;
  const fetch = t.mock.method(
    globalThis,
    "fetch",
    async (input: RequestInfo | URL) => {
      if (offline) {
        offline = false;
        throw new TypeError("Offline");
      }
      return String(input) === href
        ? htmlResponse("<head><title>Now available</title></head>")
        : new Response(null, { status: 404 });
    },
  );
  assert.equal(await getBrowserLinkPreview(href), null);
  assert.deepEqual(await getBrowserLinkPreview(href), {
    metadata: { title: "Now available", description: undefined, pageUrl: href },
    favicon: null,
  });
  assert.equal(fetch.mock.callCount(), 3);
});

for (const href of [
  "invalid",
  "/relative",
  "javascript:alert(1)",
  "file:///tmp/page.html",
  "data:text/html,test",
]) {
  test(`browser previews skip unsupported URL ${href}`, async (t) => {
    const fetch = t.mock.method(
      globalThis,
      "fetch",
      async () => new Response(),
    );
    assert.equal(await getBrowserLinkPreview(href), null);
    assert.equal(fetch.mock.callCount(), 0);
  });
}

for (const [name, response] of [
  ["empty", () => htmlResponse("<head></head>")],
  ["JSON", () => Response.json({ title: "Not HTML" })],
  ["HTTP error", () => new Response(null, { status: 503 })],
  ["oversized", () => htmlResponse("x".repeat(512 * 1024 + 1))],
] as const) {
  test(`browser previews reject ${name} responses`, async (t) => {
    const fetch = t.mock.method(globalThis, "fetch", async () => response());
    assert.equal(
      await getBrowserLinkPreview(
        `https://browser-failure.test/${encodeURIComponent(name)}`,
      ),
      null,
    );
    assert.equal(fetch.mock.callCount(), 1);
  });
}
