import assert from "node:assert/strict";
import fs, { readdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import test, { type TestContext } from "node:test";
import sharp from "sharp";
import {
  generateResponsiveImage,
  inspectLocalImage,
  responsiveWidths,
} from "./responsive-images.ts";
import { temporaryDirectory, writePng } from "./test-helpers.ts";

async function fixture(t: TestContext) {
  const directory = await temporaryDirectory(t);
  const filename = path.join(directory, "source.png");
  await writePng(filename);
  return { directory, filename };
}

for (const [width, expected] of [
  [200, [200]],
  [640, [384, 640]],
  [1000, [384, 640, 848, 896, 1000]],
  [3000, [384, 640, 848, 896, 1280, 1920]],
] as const) {
  test(`responsive widths for ${width}px are capped and unique`, () => {
    assert.deepEqual(responsiveWidths(width), expected);
  });
}

for (const [extension, lossless] of [
  ["png", true],
  ["jpeg", false],
] as const) {
  test(`${extension} variants preserve encoding and reuse complete files`, async (t) => {
    const { directory, filename: png } = await fixture(t);
    const filename = path.join(directory, `source.${extension}`);
    if (!lossless) await sharp(png).jpeg().toFile(filename);
    const image = await generateResponsiveImage(filename, directory);
    assert.ok(image);
    assert.equal(image.lossless, lossless);
    assert.equal(image.previewUrl, undefined);
    const target = path.join(directory, image.variants[0].url);
    const expected = await sharp(filename)
      .autoOrient()
      .resize({ width: 8, withoutEnlargement: true })
      .webp({ quality: 82, lossless })
      .toBuffer();
    assert.deepEqual(await readFile(target), expected);
    const before = await stat(target, { bigint: true });
    assert.deepEqual(await generateResponsiveImage(filename, directory), image);
    const after = await stat(target, { bigint: true });
    assert.deepEqual([after.mtimeNs, after.ino], [before.mtimeNs, before.ino]);
    assert.deepEqual(await readdir(path.dirname(target)), [
      path.basename(target),
    ]);
  });
}

test("source edits and retries are not hidden by a process-wide cache", async (t) => {
  const { filename } = await fixture(t);
  const before = await inspectLocalImage(filename);
  await writePng(filename, { width: 12, height: 10, background: "blue" });
  const after = await inspectLocalImage(filename);
  assert.deepEqual([after.width, after.height], [12, 10]);
  assert.notDeepEqual(after.responsive?.variants, before.responsive?.variants);
  await writeFile(filename, "invalid image");
  await assert.rejects(inspectLocalImage(filename));
  await writePng(filename);
  assert.deepEqual(await inspectLocalImage(filename), before);
});

test("unsupported files are skipped without being opened", async (t) => {
  const directory = await temporaryDirectory(t);
  assert.equal(
    await generateResponsiveImage(
      path.join(directory, "missing.md"),
      directory,
    ),
    null,
  );
});

test("output filesystem errors are propagated rather than treated as cache misses", async (t) => {
  const { directory, filename } = await fixture(t);
  const notDirectory = path.join(directory, "not-a-directory");
  await writeFile(notDirectory, "file");
  await assert.rejects(generateResponsiveImage(filename, notDirectory), {
    code: "ENOTDIR",
  });
});

test("concurrent encodes publish complete images without temporary leftovers", async (t) => {
  const { directory, filename } = await fixture(t);
  const [first, second] = await Promise.all([
    generateResponsiveImage(filename, directory),
    generateResponsiveImage(filename, directory),
  ]);
  assert.ok(first);
  assert.deepEqual(first, second);
  const target = path.join(directory, first.variants[0].url);
  assert.deepEqual(await readdir(path.dirname(target)), [
    path.basename(target),
  ]);
  const metadata = await sharp(target).metadata();
  assert.deepEqual([metadata.width, metadata.height], [8, 6]);
});

test("failed publication removes temporary output and can be retried", async (t) => {
  const { directory, filename } = await fixture(t);
  const failure = new Error("Simulated publication failure");
  const rename = t.mock.method(fs, "rename", async () => {
    throw failure;
  });
  await assert.rejects(
    generateResponsiveImage(filename, directory),
    (error) => error === failure,
  );
  assert.deepEqual(await readdir(path.join(directory, "_responsive")), []);
  rename.mock.restore();
  const image = await generateResponsiveImage(filename, directory);
  assert.ok(image);
  const metadata = await sharp(
    path.join(directory, image.variants[0].url),
  ).metadata();
  assert.deepEqual([metadata.width, metadata.height], [8, 6]);
});
