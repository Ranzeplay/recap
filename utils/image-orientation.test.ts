import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import sharp from "sharp";
import type { MediaNode } from "./media-types.ts";
import rehypeImageDimensions from "./rehype-image-dimensions.ts";
import {
  generateResponsiveImage,
  inspectLocalImage,
} from "./responsive-images.ts";
import { temporaryDirectory } from "./test-helpers.ts";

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
const pixels = (values: number[]) =>
  Buffer.from(values.flatMap((value) => [value * 30, value * 30, value * 30]));

for (const [index, layout] of layouts.entries()) {
  const orientation = index + 1;
  test(`image previews bake in EXIF orientation ${orientation} without altering the source`, async (t) => {
    // The MDX plugin deliberately inspects only paths within the project.
    const directory = await temporaryDirectory(t, process.cwd());
    const filename = path.join(directory, "source.webp");
    await sharp(pixels(layouts[0]), {
      raw: { width: 3, height: 2, channels: 3 },
    })
      .withMetadata({ orientation })
      .webp({ lossless: true })
      .toFile(filename);
    const original = await readFile(filename);
    const { responsive: image } = await inspectLocalImage(filename);
    assert.ok(image);
    assert.deepEqual(await generateResponsiveImage(filename, directory), image);
    assert.deepEqual(await readFile(filename), original);
    if (orientation === 1) {
      assert.equal(image.previewUrl, undefined);
      return;
    }
    assert.ok(image.previewUrl);
    const preview = path.join(directory, image.previewUrl);
    const metadata = await sharp(preview).metadata();
    const size = orientation >= 5 ? [2, 3] : [3, 2];
    assert.deepEqual(
      [metadata.width, metadata.height, metadata.orientation],
      [...size, undefined],
    );
    assert.deepEqual(
      await sharp(preview).removeAlpha().raw().toBuffer(),
      pixels(layout),
    );

    const node: MediaNode = {
      type: "element",
      tagName: "img",
      properties: { src: "source.webp" },
    };
    await rehypeImageDimensions()(node, {
      path: path.join(directory, "test.md"),
    });
    assert.deepEqual(
      [
        node.properties?.src,
        node.properties?.width,
        node.properties?.height,
        node.properties?.["data-preview-src"],
      ],
      ["source.webp", ...size, image.previewUrl],
    );
  });
}
