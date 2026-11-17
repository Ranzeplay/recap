import fs from "node:fs/promises";
import path from "node:path";
import {
  generateResponsiveImage,
  type ResponsiveImage,
} from "./responsive-images.ts";

const root = process.cwd();
const publicDir = path.join(root, "public");

async function* walk(directory: string): AsyncGenerator<string> {
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || entry.name === "_responsive") continue;
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) yield* walk(filename);
    else if (entry.isFile()) yield filename;
  }
}

let count = 0;
let previews = 0;
const manifest: Record<
  string,
  Pick<ResponsiveImage, "variants" | "previewUrl">
> = {};
// Sequential processing bounds memory use for large camera originals.
for (const directory of [path.join(root, "content"), publicDir]) {
  for await (const filename of walk(directory)) {
    const image = await generateResponsiveImage(filename, publicDir);
    if (!image) continue;
    count += image.variants.length;
    if (image.previewUrl) previews++;
    manifest[path.relative(root, filename)] = {
      variants: image.variants,
      previewUrl: image.previewUrl,
    };
  }
}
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
