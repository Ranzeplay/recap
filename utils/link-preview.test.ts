import assert from "node:assert/strict";
import test from "node:test";
import { getLinkFavicon, getLinkMetadata } from "./fetch-link-preview.ts";
import { parseLinkMetadata } from "./link-preview.ts";
import remarkLinkPreview from "./remark-link-preview.ts";

test("extracts decoded Open Graph metadata and falls back to HTML metadata", () => {
  assert.deepEqual(
    parseLinkMetadata(
      '<title>Fallback</title><meta content="A &amp; B" property="og:title"><meta name="description" content="A description"><meta content="OG description" property="og:description">',
    ),
    { title: "A & B", description: "OG description" },
  );
  assert.deepEqual(
    parseLinkMetadata(
      '<title>Page title</title><meta content="Text" name="description">',
    ),
    {
      title: "Page title",
      description: "Text",
    },
  );
  assert.deepEqual(
    parseLinkMetadata(
      '<link rel="shortcut icon" href="/favicon.png"><meta property="og:title" content="A title">',
    ),
    { title: "A title", description: undefined, favicon: "/favicon.png" },
  );
});

test("fetches cached metadata and embeds a favicon, with a conventional fallback", async (t) => {
  const originalFetch = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = originalFetch;
  });
  const requests: string[] = [];
  globalThis.fetch = async (input, init) => {
    const url = String(input);
    requests.push(url);
    assert.equal(init?.cache, "force-cache");
    if (url.endsWith("/article"))
      return new Response(
        '<head><meta property="og:title" content="Example"><link rel="icon" href="/missing.png"></head>',
        { headers: { "content-type": "text/html" } },
      );
    if (url.endsWith("/missing.png"))
      return new Response(null, { status: 404 });
    if (url.endsWith("/favicon.ico"))
      return new Response(new Uint8Array([0, 0, 1, 0]), {
        headers: { "content-type": "image/x-icon" },
      });
    throw new Error(`Unexpected URL ${url}`);
  };
  const metadata = await getLinkMetadata("https://example.test/article");
  assert.equal(metadata?.title, "Example");
  assert.equal(
    await getLinkFavicon(metadata?.pageUrl ?? "", metadata?.favicon),
    "data:image/x-icon;base64,AAABAA==",
  );
  assert.deepEqual(requests, [
    "https://example.test/article",
    "https://example.test/missing.png",
    "https://example.test/favicon.ico",
  ]);
});

test("converts only standalone external links, preserving images and inline links", () => {
  const tree = {
    type: "root",
    children: [
      {
        type: "paragraph",
        children: [
          {
            type: "link",
            url: "https://example.com",
            children: [{ type: "text", value: "Example" }],
          },
        ],
      },
      {
        type: "paragraph",
        children: [{ type: "image", url: "https://example.com/image.png" }],
      },
      {
        type: "paragraph",
        children: [
          { type: "text", value: "Read " },
          { type: "link", url: "https://example.com" },
        ],
      },
      { type: "paragraph", children: [{ type: "link", url: "/local" }] },
    ],
  };
  remarkLinkPreview()(tree);
  assert.equal(tree.children[0].type, "mdxJsxFlowElement");
  assert.deepEqual(
    tree.children.slice(1).map((node) => node.type),
    ["paragraph", "paragraph", "paragraph"],
  );
});

test("keeps links inline inside lists and other nested content", () => {
  const paragraph = () => ({
    type: "paragraph",
    children: [
      {
        type: "link",
        url: "https://example.com/article",
        children: [{ type: "text", value: "Article" }],
      },
    ],
  });
  const tree = {
    type: "root",
    children: [
      {
        type: "list",
        children: [
          { type: "listItem", children: [paragraph()] },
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
      { type: "blockquote", children: [paragraph()] },
    ],
  };
  const original = structuredClone(tree);
  remarkLinkPreview()(tree);
  assert.deepEqual(tree, original);
});

test("preserves custom block-link titles and leaves empty titles available for metadata", () => {
  for (const label of ["My title", "", "https://example.com"]) {
    const tree = {
      type: "root",
      children: [
        {
          type: "paragraph",
          children: [
            {
              type: "link",
              url: "https://example.com",
              children: [{ type: "text", value: label }],
            },
          ],
          attributes: [] as { type: string; name: string; value: string }[],
        },
      ],
    };
    remarkLinkPreview()(tree);
    assert.equal(
      tree.children[0].attributes.find(
        (attribute) => attribute.name === "label",
      )?.value,
      label,
    );
  }
});
