import fs from "node:fs/promises";
import { availableParallelism } from "node:os";
import path from "node:path";
import { forEachConcurrent } from "./for-each-concurrent.ts";
import {
  generateResponsiveImage,
  isSupportedImage,
  type ResponsiveImage,
} from "./responsive-images.ts";

const root = process.cwd();
const publicDir = path.join(root, "public");
const concurrency = Math.min(4, availableParallelism());

async function* walk(directory: string): AsyncGenerator<string> {
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    if (
      entry.name.startsWith(".") ||
      entry.name === "_responsive" ||
      (entry.name === "og" && directory === publicDir)
    )
      continue;
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) yield* walk(filename);
    else if (entry.isFile()) yield filename;
  }
}

let count = 0;
let previews = 0;
const imageFiles: string[] = [];
const failures: Array<{ filename: string; reason: string }> = [];
const manifest: Record<
  string,
  Pick<ResponsiveImage, "variants" | "previewUrl">
> = {};
// Fresh checkouts may have no public directory because generated assets are ignored.
await fs.mkdir(publicDir, { recursive: true });
for (const directory of [path.join(root, "content"), publicDir]) {
  console.log(`Scanning ${path.relative(root, directory)} for images...`);
  for await (const filename of walk(directory)) {
    if (isSupportedImage(filename)) imageFiles.push(filename);
  }
}

console.log(
  `Found ${imageFiles.length} images to process (concurrency: ${concurrency}).`,
);
await forEachConcurrent(imageFiles, concurrency, async (filename, index) => {
  const relativeFilename = path.relative(root, filename);
  console.log(
    `[${index + 1}/${imageFiles.length}] Processing ${relativeFilename}`,
  );
  try {
    const image = await generateResponsiveImage(filename, publicDir);
    if (!image) return;
    count += image.variants.length;
    if (image.previewUrl) previews++;
    manifest[relativeFilename] = {
      variants: image.variants,
      previewUrl: image.previewUrl,
    };
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    failures.push({ filename: relativeFilename, reason });
    console.error(
      `Skipping responsive variants for ${relativeFilename}: ${reason}`,
    );
  }
});
const manifestPath = path.join(publicDir, "_responsive", "manifest.json");
const serialized = JSON.stringify(
  Object.fromEntries(
    Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)),
  ),
);
await fs.mkdir(path.dirname(manifestPath), { recursive: true });
const previous = await fs
  .readFile(manifestPath, "utf8")
  .catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return "";
    throw error;
  });
if (previous !== serialized) await fs.writeFile(manifestPath, serialized);
console.log(
  `Prepared ${count} responsive image variants and ${previews} oriented previews.`,
);
if (failures.length > 0) {
  console.warn(
    `Skipped responsive image generation for ${failures.length} source image(s); the original files were kept.`,
  );
}
