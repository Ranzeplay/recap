import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { copyFile, mkdir, mkdtemp, readFile, rm, stat } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import sharp from "sharp";

const run = promisify(execFile);
const generator = fileURLToPath(
  new URL("./generate-responsive-images.ts", import.meta.url),
);

test("image preparation works without public on a fresh checkout", async (t) => {
  const root = await mkdtemp(path.join(os.tmpdir(), "recap-fresh-images-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const assets = path.join(root, "content/2026/assets");
  const publicDir = path.join(root, "public");
  await mkdir(assets, { recursive: true });
  const source = path.join(assets, "source.png");
  await sharp({
    create: { width: 8, height: 6, channels: 3, background: "red" },
  })
    .png()
    .toFile(source);
  await assert.rejects(stat(publicDir), { code: "ENOENT" });

  await run(process.execPath, [generator], { cwd: root });
  const manifestPath = path.join(publicDir, "_responsive/manifest.json");
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  assert.deepEqual(Object.keys(manifest), ["content/2026/assets/source.png"]);
  const variant = manifest["content/2026/assets/source.png"].variants[0];
  const image = await sharp(path.join(publicDir, variant.url)).metadata();
  assert.equal(image.format, "webp");
  assert.deepEqual([image.width, image.height], [8, 6]);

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
