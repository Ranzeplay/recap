import fs from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const contentDir = path.join(root, "content");
const assetNamePattern = /^[\w.-]+$/;
const assetReferencePattern = /(?:\.\/)?assets\/([^?#\s)"'<>]+)/g;

const years = (await fs.readdir(contentDir, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory() && /^\d{4}$/.test(entry.name))
  .map((entry) => entry.name)
  .sort();

const assets = new Set<string>();
const usedAssets = new Set<string>();
const missingReferences = new Set<string>();

for (const year of years) {
  const assetDir = path.join(contentDir, year, "assets");
  const files = await fs
    .readdir(assetDir, { withFileTypes: true })
    .catch((error: NodeJS.ErrnoException) => {
      if (error.code === "ENOENT") return [];
      throw error;
    });

  for (const file of files) {
    if (
      file.isFile() &&
      !file.name.startsWith(".") &&
      assetNamePattern.test(file.name)
    )
      assets.add(`${year}/${file.name}`);
  }
}

for (const year of years) {
  const documents = await fs.readdir(path.join(contentDir, year), {
    withFileTypes: true,
  });
  for (const document of documents) {
    if (!document.isFile() || !document.name.endsWith(".mdx")) continue;
    const source = await fs.readFile(
      path.join(contentDir, year, document.name),
      "utf8",
    );
    for (const match of source.matchAll(assetReferencePattern)) {
      let reference: string;
      try {
        reference = decodeURIComponent(match[1]).replace(/^\.\//, "");
      } catch {
        continue;
      }
      const [referenceYear, ...filenameParts] = reference.split("/");
      const targetYear = /^\d{4}$/.test(referenceYear) ? referenceYear : year;
      const filename = /^\d{4}$/.test(referenceYear)
        ? filenameParts.join("/")
        : reference;
      if (!filename || filename.includes("/")) continue;
      const key = `${targetYear}/${filename}`;
      if (assets.has(key)) usedAssets.add(key);
      else missingReferences.add(key);
    }
  }
}

const unusedAssets = [...assets]
  .filter((asset) => !usedAssets.has(asset))
  .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));

console.log("\nUnused source assets after build:");
console.log(
  `${unusedAssets.length} unused of ${assets.size} source assets (${usedAssets.size} referenced in articles).`,
);
if (unusedAssets.length) {
  for (const asset of unusedAssets)
    console.log(`  content/${asset.replace("/", "/assets/")}`);
} else {
  console.log("  None.");
}

if (missingReferences.size) {
  console.warn("\nArticle asset references with no matching source file:");
  for (const reference of [...missingReferences].sort())
    console.warn(`  content/${reference.replace("/", "/assets/")}`);
}
