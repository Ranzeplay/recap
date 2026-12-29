import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import type { MediaNode } from "./media-types.ts";
import rehypeAssetLinks from "./rehype-asset-links.ts";

const article = {
  path: path.join(process.cwd(), "content/2026/chapter/ep1.mdx"),
};

for (const [href, expected] of [
  ["assets/notes.pdf", "/assets/2026/notes.pdf"],
  [
    "./assets/notes.pdf?download=1#page=2",
    "/assets/2026/notes.pdf?download=1#page=2",
  ],
  ["/assets/2025/notes.pdf", "/assets/2025/notes.pdf"],
]) {
  test(`asset links map and open safely for ${href}`, () => {
    const link: MediaNode = {
      type: "element",
      tagName: "a",
      properties: { href },
    };
    rehypeAssetLinks()(
      {
        type: "root",
        children: [{ type: "element", tagName: "p", children: [link] }],
      },
      article,
    );
    assert.deepEqual(link.properties, {
      href: expected,
      target: "_blank",
      rel: ["noopener", "noreferrer"],
    });
  });
}

for (const rel of ["nofollow", ["nofollow", "noopener"]]) {
  test(`asset links preserve rel ${JSON.stringify(rel)} without duplicates`, () => {
    const link: MediaNode = {
      type: "element",
      tagName: "a",
      properties: { href: "assets/notes.pdf", rel },
    };
    rehypeAssetLinks()(link, article);
    assert.deepEqual(link.properties?.rel, [
      "nofollow",
      "noopener",
      "noreferrer",
    ]);
  });
}

test("asset rewriting preserves external links, fragments and article links", () => {
  const tree = {
    type: "root",
    children: [
      "https://example.com/assets/notes.pdf",
      "#section",
      "other-article",
    ].map((href) => ({ type: "element", tagName: "a", properties: { href } })),
  };
  const original = structuredClone(tree);
  rehypeAssetLinks()(tree, article);
  assert.deepEqual(tree, original);
});

test("asset rewriting preserves links outside yearly content", () => {
  const link = {
    type: "element",
    tagName: "a",
    properties: { href: "assets/notes.pdf" },
  };
  const original = structuredClone(link);
  rehypeAssetLinks()(link, { path: path.join(process.cwd(), "app/about.mdx") });
  assert.deepEqual(link, original);
});

for (const prefix of ["assets/", "./assets/"]) {
  test(`image rewriting preserves responsive sources for ${prefix}`, () => {
    const properties = {
      src: `${prefix}IMG_8760.jpeg?original=1#image`,
      srcSet: "/_responsive/example-640.webp 640w",
      "data-preview-src": "/_responsive/example-oriented.webp",
    };
    const expected = {
      ...properties,
      src: "/assets/2026/IMG_8760.jpeg?original=1#image",
    };
    const image: MediaNode = { type: "element", tagName: "img", properties };
    rehypeAssetLinks()(image, article);
    assert.deepEqual(image.properties, expected);
  });
}
