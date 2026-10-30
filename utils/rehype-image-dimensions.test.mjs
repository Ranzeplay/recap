import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import sharp from "sharp";
import rehypeImageDimensions from "./rehype-image-dimensions.mjs";

const file = {
  path: path.resolve("content/2025/travel.mdx"),
  messages: [],
  message(message) {
    this.messages.push(message);
  },
  fail(message) {
    throw new Error(message);
  },
};
const image = (src, properties = {}) => ({
  type: "element",
  tagName: "img",
  properties: { src, ...properties },
  children: [],
});
const transform = (nodes) =>
  rehypeImageDimensions()({ type: "root", children: nodes }, file);

test("all available article images receive positive intrinsic dimensions", async () => {
  const sources = new Set();
  async function collect(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const filename = path.join(directory, entry.name);
      if (entry.isDirectory()) await collect(filename);
      else if (entry.name.endsWith(".mdx")) {
        const markdown = await readFile(filename, "utf8");
        for (const match of markdown.matchAll(/!\[[^\]]*\]\(([^\s)]+)\)/g)) {
          sources.add(match[1]);
        }
      }
    }
  }
  await collect("content");
  assert.ok(sources.size > 0);
  const nodes = [...sources].map((src) => image(src));
  // Include nested elements to exercise traversal through Markdown paragraphs.
  await transform([{ type: "element", tagName: "p", children: nodes }]);
  for (const node of nodes) {
    if (!node.properties.width) {
      // Existing broken references must not prevent other articles from building.
      const filename = node.properties.src.replace(
        /^\/assets\/(\d{4})\//,
        "content/$1/assets/",
      );
      await assert.rejects(sharp(filename).metadata());
      assert.ok(
        file.messages.some((message) => message.includes(node.properties.src)),
      );
      continue;
    }
    assert.ok(node.properties.width > 0, node.properties.src);
    assert.ok(node.properties.height > 0, node.properties.src);
  }
});

test("dimensions match oriented metadata and URL query strings are ignored", async () => {
  const node = image("/assets/2025/DSCF2618.webp?version=1#photo");
  await transform([node]);
  const { autoOrient } = await sharp(
    "content/2025/assets/DSCF2618.webp",
  ).metadata();
  assert.equal(node.properties.width, autoOrient.width);
  assert.equal(node.properties.height, autoOrient.height);
});

test("public and relative images are resolved; explicit dimensions are preserved", async () => {
  const nodes = [
    image("/next.svg"),
    image("./assets/DSCF2618.webp", { width: 400, height: 300 }),
  ];
  await transform(nodes);
  assert.ok(nodes[0].properties.width > 0);
  assert.deepEqual(nodes[1].properties, {
    src: "./assets/DSCF2618.webp",
    width: 400,
    height: 300,
  });
});

test("remote and inline images are left untouched without network requests", async () => {
  const nodes = [
    image("https://example.com/photo.jpg"),
    image("//example.com/photo.jpg"),
    image("data:image/png;base64,abc"),
  ];
  await transform(nodes);
  for (const node of nodes) assert.equal(node.properties.width, undefined);
});

test("missing images warn without preventing the build", async () => {
  const node = image("/assets/2025/nonexistent-image.webp");
  await transform([node]);
  assert.equal(node.properties.width, undefined);
  assert.ok(
    file.messages.some((message) => message.includes(node.properties.src)),
  );
});

test("paths outside the project are rejected", async () => {
  await assert.rejects(
    transform([image("../../../outside.png")]),
    /outside the project/,
  );
});
