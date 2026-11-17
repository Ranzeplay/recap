import fs from "node:fs/promises";
import path from "node:path";
import {
  generateResponsiveImage,
  inspectResponsiveImage,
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
const manifest: Record<string, unknown> = {};
// Sequential processing bounds memory use for large camera originals.
for (const directory of [path.join(root, "content"), publicDir]) {
  for await (const filename of walk(directory)) {
    count += await generateResponsiveImage(filename, publicDir);
    const image = await inspectResponsiveImage(filename);
    if (image)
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
const previous = await fs.readFile(manifestPath, "utf8").catch(() => "");
if (previous !== serialized) await fs.writeFile(manifestPath, serialized);
console.log(`Prepared ${count} responsive image variants.`);
