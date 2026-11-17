import assert from "node:assert/strict";
import fs, {
  mkdtemp,
  readdir,
  readFile,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test, { type TestContext } from "node:test";
import sharp from "sharp";
import {
  generateResponsiveImage,
  inspectLocalImage,
  responsiveWidths,
} from "./responsive-images.ts";

async function fixture(t: TestContext) {
  const directory = await mkdtemp(path.join(os.tmpdir(), "recap-images-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const filename = path.join(directory, "source.png");
  await sharp({
    create: { width: 8, height: 6, channels: 3, background: "red" },
  })
    .png()
    .toFile(filename);
  return { directory, filename };
}

test("responsive widths are capped, deduplicated, and ordered", () => {
  assert.deepEqual(responsiveWidths(200), [200]);
  assert.deepEqual(responsiveWidths(640), [384, 640]);
  assert.deepEqual(responsiveWidths(1000), [384, 640, 848, 896, 1000]);
  assert.deepEqual(responsiveWidths(3000), [384, 640, 848, 896, 1280, 1920]);
});

test("generated variants preserve encoding settings and are reused", async (t) => {
  const { directory, filename } = await fixture(t);
  const image = await generateResponsiveImage(filename, directory);
  assert.ok(image);
  assert.equal(image.lossless, true);
  assert.equal(image.previewUrl, undefined);
  const target = path.join(directory, image.variants[0].url);
  const expected = await sharp(filename)
    .autoOrient()
    .resize({ width: 8, withoutEnlargement: true })
    .webp({ quality: 82, lossless: true })
    .toBuffer();
  assert.deepEqual(await readFile(target), expected);
  const before = await stat(target, { bigint: true });
  assert.deepEqual(await generateResponsiveImage(filename, directory), image);
  const after = await stat(target, { bigint: true });
  assert.equal(after.mtimeNs, before.mtimeNs);
  assert.equal(after.ino, before.ino);
  assert.deepEqual(await readdir(path.dirname(target)), [
    path.basename(target),
  ]);
});

test("source edits and retries are not hidden by a process-wide cache", async (t) => {
  const { filename } = await fixture(t);
  const before = await inspectLocalImage(filename);
  await sharp({
    create: { width: 12, height: 10, channels: 3, background: "blue" },
  })
    .png()
    .toFile(filename);
  const after = await inspectLocalImage(filename);
  assert.deepEqual([after.width, after.height], [12, 10]);
  assert.notDeepEqual(after.responsive?.variants, before.responsive?.variants);
  await writeFile(filename, "invalid image");
  await assert.rejects(inspectLocalImage(filename));
  await sharp({
    create: { width: 8, height: 6, channels: 3, background: "red" },
  })
    .png()
    .toFile(filename);
  assert.deepEqual(await inspectLocalImage(filename), before);
});

test("lossy variants keep the existing quality-82 encoding policy", async (t) => {
  const { directory, filename } = await fixture(t);
  const jpeg = path.join(directory, "source.jpeg");
  await writeFile(jpeg, await sharp(filename).jpeg().toBuffer());
  const image = await generateResponsiveImage(jpeg, directory);
  assert.ok(image);
  assert.equal(image.lossless, false);
  const expected = await sharp(jpeg)
    .autoOrient()
    .resize({ width: 8, withoutEnlargement: true })
    .webp({ quality: 82, lossless: false })
    .toBuffer();
  assert.deepEqual(
    await readFile(path.join(directory, image.variants[0].url)),
    expected,
  );
});

test("unsupported files are skipped without being opened", async (t) => {
  const { directory } = await fixture(t);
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
  const rename = t.mock.method(fs, "rename", async () => {
    throw new Error("Simulated publication failure");
  });
  await assert.rejects(generateResponsiveImage(filename, directory), {
    message: "Simulated publication failure",
  });
  assert.deepEqual(await readdir(path.join(directory, "_responsive")), []);
  rename.mock.restore();
  assert.ok(await generateResponsiveImage(filename, directory));
});
