import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { Noto_Serif_SC } from "next/font/google";
import CollectionList from "@/components/collectionList";
import NavbarTitleSetter from "@/components/navbarTitleSetter";
import type { Article, Collection } from "@/models/collection";

const notoSerif = Noto_Serif_SC({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
});

async function collectFilesRecursively(
  dirPath: string,
): Promise<(Collection | Article)[]> {
  const entries: (Collection | Article)[] = [];
  const items = await fs.readdir(dirPath, { withFileTypes: true });

  for (const item of items) {
    const fullPath = path.join(dirPath, item.name);

    if (item.isDirectory()) {
      const subEntries = await collectFilesRecursively(fullPath);
      entries.push(...subEntries);
    } else if (item.name.endsWith(".md") || item.name.endsWith(".mdx")) {
      const content = await fs.readFile(fullPath, "utf-8");
      const { data } = matter(content);

      entries.push({
        slug: item.name.replace(".mdx", "").replace(".md", ""),
        title: data.title || item.name,
      });
    }
  }

  return entries;
}

export default async function Page() {
  const collections: Collection[] = [];
  const CONTENT_DIR = path.join(process.cwd(), "content");

  const dirs = await fs.readdir(CONTENT_DIR, { withFileTypes: true });

  for (const dir of dirs) {
    if (!dir.isDirectory()) continue;

    const collectionPath = path.join(CONTENT_DIR, dir.name);
    const entries = await collectFilesRecursively(collectionPath);

    const collectionMetaPath = path.join(collectionPath, "meta.json");
    let collectionTitle = dir.name;

    try {
      const metaContent = await fs.readFile(collectionMetaPath, "utf-8");
      const meta = JSON.parse(metaContent) as { title?: string };
      if (meta.title) {
        collectionTitle = meta.title;
      }
    } catch {
      // If meta.json doesn't exist or is invalid, we just use the directory name
    }

    collections.push({
      slug: dir.name,
      title: collectionTitle,
      entries,
    });
  }

  return (
    <>
      <NavbarTitleSetter title="Collections" />
      <div className="container mx-auto mt-16 mb-8 px-4 md:px-12">
        <div className="flex flex-col gap-y-12">
          <h1 className={`text-5xl font-bold ${notoSerif.className}`}>
            Collections
          </h1>

          <div className="h-1 w-full bg-neutral-300"></div>

          <div className="ml-2">
            <CollectionList collections={collections} isTopLevel={true} />
          </div>
        </div>
      </div>
    </>
  );
}
