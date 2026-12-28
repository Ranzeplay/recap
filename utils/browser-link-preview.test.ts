import assert from "node:assert/strict";
import test from "node:test";
import { getBrowserLinkPreview } from "./browser-link-preview.ts";

test("browser retries fetch fresh metadata and share results across links", async (t) => {
  const requests: string[] = [];
  t.mock.method(
    globalThis,
    "fetch",
    async (input: RequestInfo | URL, options?: RequestInit) => {
      const url = String(input);
      requests.push(url);
      assert.equal(options?.cache, "no-store");
      assert.equal(options?.credentials, "omit");
      if (url.endsWith("/article")) {
        const response = new Response(
          '<head><title>Recovered &amp; decoded</title><meta name="description" content="A description"><link rel="icon" href="./icon.png"></head>',
          { headers: { "content-type": "text/html" } },
        );
        Object.defineProperty(response, "url", {
          value: "https://browser-success.test/redirected/article",
        });
        return response;
      }
      assert.equal(url, "https://browser-success.test/redirected/icon.png");
      return new Response(new Uint8Array([137, 80, 78, 71]), {
        headers: { "content-type": "image/png" },
      });
    },
  );
  const first = getBrowserLinkPreview("https://browser-success.test/article");
  assert.equal(
    getBrowserLinkPreview("https://browser-success.test/article"),
    first,
  );
  assert.deepEqual(await first, {
    metadata: {
      title: "Recovered & decoded",
      description: "A description",
      favicon: "./icon.png",
      pageUrl: "https://browser-success.test/redirected/article",
    },
    favicon: "data:image/png;base64,iVBORw==",
  });
  assert.equal(
    await getBrowserLinkPreview("https://browser-success.test/article"),
    await first,
  );
  assert.equal(requests.length, 2);
});

test("blocked browser fetches remain fallbacks and can retry on a later visit", async (t) => {
  let calls = 0;
  t.mock.method(globalThis, "fetch", async (input: RequestInfo | URL) => {
    calls++;
    if (calls === 1) throw new TypeError("Failed to fetch (CORS or offline)");
    if (String(input).endsWith("/favicon.ico"))
      return new Response(null, { status: 404 });
    return new Response("<head><title>Now available</title></head>", {
      headers: { "content-type": "text/html" },
    });
  });
  assert.equal(
    await getBrowserLinkPreview("https://browser-retry.test/article"),
    null,
  );
  assert.equal(
    (await getBrowserLinkPreview("https://browser-retry.test/article"))
      ?.metadata.title,
    "Now available",
  );
  assert.equal(calls, 3);
});

test("invalid URLs and unsupported schemes never cause browser fetches", async (t) => {
  t.mock.method(globalThis, "fetch", async () => {
    assert.fail("Unexpected fetch");
  });
  for (const href of [
    "invalid",
    "/relative",
    "javascript:alert(1)",
    "file:///tmp/page.html",
    "data:text/html,test",
  ]) {
    assert.equal(await getBrowserLinkPreview(href), null);
  }
});

test("empty, non-HTML, failed and oversized browser responses keep ordinary links", async (t) => {
  for (const [name, response] of [
    [
      "empty",
      new Response("<head></head>", {
        headers: { "content-type": "text/html" },
      }),
    ],
    ["json", Response.json({ title: "Not a webpage" })],
    ["unavailable", new Response(null, { status: 503 })],
    [
      "oversized",
      new Response("x".repeat(512 * 1024 + 1), {
        headers: { "content-type": "text/html" },
      }),
    ],
  ] as const) {
    const fetch = t.mock.method(globalThis, "fetch", async () => response);
    assert.equal(
      await getBrowserLinkPreview(`https://browser-failure.test/${name}`),
      null,
    );
    fetch.mock.restore();
  }
});
