import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { copyFile, mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import sharp from "sharp";
import { temporaryDirectory, writePng } from "./test-helpers.ts";

const run = promisify(execFile);
const generator = fileURLToPath(
  new URL("./generate-responsive-images.ts", import.meta.url),
);

test("image preparation creates public, discovers authored images and skips generated outputs", async (t) => {
  const root = await temporaryDirectory(t);
  const assets = path.join(root, "content/2026/assets");
  const publicDir = path.join(root, "public");
  await mkdir(assets, { recursive: true });
  const source = path.join(assets, "source.png");
  await writePng(source);
  await assert.rejects(stat(publicDir), { code: "ENOENT" });

  await run(process.execPath, [generator], { cwd: root });
  const manifestPath = path.join(publicDir, "_responsive/manifest.json");
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  assert.deepEqual(Object.keys(manifest), ["content/2026/assets/source.png"]);
  const variant = manifest["content/2026/assets/source.png"].variants[0];
  const image = await sharp(path.join(publicDir, variant.url)).metadata();
  assert.deepEqual([image.format, image.width, image.height], ["webp", 8, 6]);

  // Subsequent builds still discover authored public assets and skip outputs.
  await copyFile(source, path.join(publicDir, "cover.png"));
  await run(process.execPath, [generator], { cwd: root });
  const updated = JSON.parse(await readFile(manifestPath, "utf8"));
  assert.deepEqual(Object.keys(updated), [
    "content/2026/assets/source.png",
    "public/cover.png",
  ]);
  assert.deepEqual(
    updated["content/2026/assets/source.png"],
    manifest["content/2026/assets/source.png"],
  );
});

test("image preparation reports an unsupported source and continues with other images", async (t) => {
  const root = await temporaryDirectory(t);
  const assets = path.join(root, "content/2026/assets");
  const publicDir = path.join(root, "public");
  await mkdir(assets, { recursive: true });
  const validImage = path.join(assets, "source.png");
  const unsupportedImage = path.join(assets, "broken.png");
  await writePng(validImage);
  await writeFile(unsupportedImage, "invalid image data");

  const { stderr } = await run(process.execPath, [generator], {
    cwd: root,
  });
  const manifest = JSON.parse(
    await readFile(path.join(publicDir, "_responsive/manifest.json"), "utf8"),
  );

  assert.deepEqual(Object.keys(manifest), ["content/2026/assets/source.png"]);
  assert.match(
    stderr,
    /Skipping responsive variants for content\/2026\/assets\/broken\.png:/,
  );
  assert.match(
    stderr,
    /Skipped responsive image generation for 1 source image\(s\); the original files were kept\./,
  );
  assert.equal(await readFile(unsupportedImage, "utf8"), "invalid image data");
});
