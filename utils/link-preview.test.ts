import assert from "node:assert/strict";
import test from "node:test";
import { getLinkFavicon, getLinkMetadata } from "./fetch-link-preview.ts";
import { parseLinkMetadata } from "./link-preview.ts";
import remarkLinkPreview from "./remark-link-preview.ts";
import { htmlResponse } from "./test-helpers.ts";

for (const [name, html, expected] of [
  [
    "Open Graph precedence and entities",
    '<title>Fallback</title><meta content="A &amp; B" property="og:title"><meta name="description" content="Fallback"><meta content="OG description" property="og:description">',
    { title: "A & B", description: "OG description" },
  ],
  [
    "HTML fallback",
    '<title>Page title</title><meta content="Text" name="description">',
    { title: "Page title", description: "Text" },
  ],
  [
    "shortcut icon",
    '<link rel="shortcut icon" href="/favicon.png"><meta property="og:title" content="A title">',
    { title: "A title", description: undefined, favicon: "/favicon.png" },
  ],
] as const) {
  test(`link metadata parses ${name}`, () => {
    assert.deepEqual(parseLinkMetadata(html), expected);
  });
}

test("server previews fall back from a missing icon to favicon.ico", async (t) => {
  const requests: string[] = [];
  t.mock.method(
    globalThis,
    "fetch",
    async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      requests.push(url);
      assert.equal(init?.cache, "force-cache");
      if (url.endsWith("/article"))
        return htmlResponse(
          '<head><meta property="og:title" content="Example"><link rel="icon" href="/missing.png"></head>',
        );
      if (url.endsWith("/missing.png"))
        return new Response(null, { status: 404 });
      assert.equal(url, "https://example.test/favicon.ico");
      return new Response(new Uint8Array([0, 0, 1, 0]), {
        headers: { "content-type": "image/x-icon" },
      });
    },
  );
  const metadata = await getLinkMetadata("https://example.test/article");
  assert.deepEqual(metadata, {
    title: "Example",
    description: undefined,
    favicon: "/missing.png",
    pageUrl: "https://example.test/article",
  });
  assert.equal(
    await getLinkFavicon(metadata.pageUrl, metadata.favicon),
    "data:image/x-icon;base64,AAABAA==",
  );
  assert.deepEqual(requests, [
    "https://example.test/article",
    "https://example.test/missing.png",
    "https://example.test/favicon.ico",
  ]);
});

const href = "https://example.com";
const paragraph = (label = "Example", url = href) => ({
  type: "paragraph",
  children: [{ type: "link", url, children: [{ type: "text", value: label }] }],
});

for (const label of ["My title", "", href]) {
  test(`standalone link cards preserve label ${JSON.stringify(label)}`, () => {
    const tree = { type: "root", children: [paragraph(label)] };
    remarkLinkPreview()(tree);
    assert.deepEqual(tree.children, [
      {
        type: "mdxJsxFlowElement",
        name: "LinkPreview",
        attributes: [
          { type: "mdxJsxAttribute", name: "href", value: href },
          { type: "mdxJsxAttribute", name: "label", value: label },
        ],
        children: [],
      },
    ]);
  });
}

test("link cards preserve images, local links, inline links and nested content", () => {
  const tree = {
    type: "root",
    children: [
      {
        type: "paragraph",
        children: [{ type: "image", url: `${href}/image.png` }],
      },
      paragraph("Local", "/local"),
      {
        type: "paragraph",
        children: [{ type: "text", value: "Read " }, ...paragraph().children],
      },
      { type: "blockquote", children: [paragraph()] },
      {
        type: "list",
        children: [
          {
            type: "listItem",
            children: [
              paragraph(),
              {
                type: "list",
                children: [{ type: "listItem", children: [paragraph()] }],
              },
            ],
          },
        ],
      },
    ],
  };
  const original = structuredClone(tree);
  remarkLinkPreview()(tree);
  assert.deepEqual(tree, original);
});
