import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import type { MediaNode } from "./media-types.ts";
import rehypeAssetLinks from "./rehype-asset-links.ts";

test("maps relative article asset links to the shared year route", () => {
  const links = [
    "assets/2026-jp-travel-narration.pdf",
    "./assets/notes.pdf?download=1#page=2",
    "/assets/2025/notes.pdf",
    "https://example.com/assets/notes.pdf",
    "#section",
    "other-article",
  ].map((href) => ({ type: "element", tagName: "a", properties: { href } }));
  const tree = {
    type: "root",
    children: [{ type: "element", tagName: "p", children: links }],
  };
  rehypeAssetLinks()(tree, {
    path: path.join(process.cwd(), "content/2026/chapter/ep1.mdx"),
  });
  assert.deepEqual(
    links.map((link) => link.properties.href),
    [
      "/assets/2026/2026-jp-travel-narration.pdf",
      "/assets/2026/notes.pdf?download=1#page=2",
      "/assets/2025/notes.pdf",
      "https://example.com/assets/notes.pdf",
      "#section",
      "other-article",
    ],
  );
});

test("opens relative and absolute asset links in new tabs, preserving existing rel values", () => {
  for (const href of ["assets/notes.pdf", "/assets/2026/notes.pdf"]) {
    const link: MediaNode = {
      type: "element",
      tagName: "a",
      properties: { href, rel: "nofollow" },
    };
    rehypeAssetLinks()(link, {
      path: path.join(process.cwd(), "content/2026/ep1.mdx"),
    });
    assert.equal(link.properties?.target, "_blank");
    assert.deepEqual(link.properties?.rel, [
      "nofollow",
      "noopener",
      "noreferrer",
    ]);
  }
});

test("leaves asset links outside yearly content unchanged", () => {
  const link = {
    type: "element",
    tagName: "a",
    properties: { href: "assets/notes.pdf" },
  };
  rehypeAssetLinks()(link, { path: path.join(process.cwd(), "app/about.mdx") });
  assert.equal(link.properties.href, "assets/notes.pdf");
});

test("maps original image sources without changing responsive variants or previews", () => {
  for (const prefix of ["assets/", "./assets/"]) {
    const image: MediaNode = {
      type: "element",
      tagName: "img",
      properties: {
        src: `${prefix}IMG_8760.jpeg?original=1#image`,
        srcSet: "/_responsive/example-640.webp 640w",
        "data-preview-src": "/_responsive/example-oriented.webp",
      },
    };
    rehypeAssetLinks()(image, {
      path: path.join(process.cwd(), "content/2026/ep1.mdx"),
    });
    assert.deepEqual(image.properties, {
      src: "/assets/2026/IMG_8760.jpeg?original=1#image",
      srcSet: "/_responsive/example-640.webp 640w",
      "data-preview-src": "/_responsive/example-oriented.webp",
    });
  }
});
