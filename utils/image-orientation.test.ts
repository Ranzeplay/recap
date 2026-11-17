import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import sharp from "sharp";
import type { MediaNode } from "./media-types.ts";
import rehypeImageDimensions from "./rehype-image-dimensions.ts";
import {
  generateResponsiveImage,
  inspectLocalImage,
} from "./responsive-images.ts";

const layouts = [
  [1, 2, 3, 4, 5, 6],
  [3, 2, 1, 6, 5, 4],
  [6, 5, 4, 3, 2, 1],
  [4, 5, 6, 1, 2, 3],
  [1, 4, 2, 5, 3, 6],
  [4, 1, 5, 2, 6, 3],
  [6, 3, 5, 2, 4, 1],
  [3, 6, 2, 5, 1, 4],
];

test("full-resolution previews bake in all eight EXIF orientations", async () => {
  const directory = await mkdtemp(
    path.join(process.cwd(), ".orientation-test-"),
  );
  try {
    for (let orientation = 1; orientation <= 8; orientation++) {
      const filename = path.join(directory, `${orientation}.webp`);
      const pixels = Buffer.from(
        [1, 2, 3, 4, 5, 6].flatMap((value) => Array(3).fill(value * 30)),
      );
      await sharp(pixels, { raw: { width: 3, height: 2, channels: 3 } })
        .withMetadata({ orientation })
        .webp({ lossless: true })
        .toFile(filename);
      const original = await readFile(filename);
      const { responsive: image } = await inspectLocalImage(filename);
      assert.ok(image);
      await generateResponsiveImage(filename, directory);
      if (orientation === 1) {
        assert.equal(image.previewUrl, undefined);
        continue;
      }
      assert.ok(image.previewUrl);
      const preview = path.join(directory, image.previewUrl);
      const metadata = await sharp(preview).metadata();
      assert.equal(metadata.orientation, undefined);
      assert.deepEqual(
        [metadata.width, metadata.height],
        orientation >= 5 ? [2, 3] : [3, 2],
      );
      const actual = await sharp(preview).removeAlpha().raw().toBuffer();
      assert.deepEqual(
        actual,
        Buffer.from(
          layouts[orientation - 1].flatMap((v) => Array(3).fill(v * 30)),
        ),
      );
      assert.deepEqual(await readFile(filename), original);

      // Relative Markdown assets resolve against the document location.
      const node: MediaNode = {
        type: "element",
        tagName: "img",
        properties: { src: `${orientation}.webp` },
      };
      await rehypeImageDimensions()(node, {
        path: path.join(directory, "test.md"),
      });
      assert.equal(node.properties?.["data-preview-src"], image.previewUrl);
      assert.deepEqual(
        [node.properties?.width, node.properties?.height],
        [metadata.width, metadata.height],
      );
      assert.equal(node.properties?.src, `${orientation}.webp`);
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
