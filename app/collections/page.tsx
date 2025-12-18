import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import Link from "next/link";
import type { Article, Collection } from "@/models/collection";

async function collectFilesRecursively(
  dirPath: string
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

    collections.push({
      slug: dir.name,
      title: dir.name,
      entries,
    });
  }
  return (
    <div className="container mx-auto mt-16 mb-8 px-12">
      <div className="flex flex-col gap-y-12">
        <h1 className="text-5xl font-bold font-serif">Collections</h1>
        <div className="ml-2">
          <CollectionList collections={collections} isTopLevel={true} />
        </div>
      </div>
    </div>
  );
}

function CollectionList({ collections, isTopLevel }: { collections: Collection[]; isTopLevel: boolean }) {
  return (
    <ul className={isTopLevel ? "space-y-8" : "ml-2 space-y-4"}>
      {collections.map((collection) => (
        <li key={collection.slug} className="flex flex-col gap-y-2">
          <h3 className={`font-semibold ${isTopLevel ? "text-3xl font-serif" : "text-lg"}`}>{collection.title}</h3>
          {collection.entries.length > 0 && (
            <ul className="ml-2 space-y-2">
              {collection.entries.map((entry) => (
                <li key={entry.slug}>
                  <Link href={`/${collection.slug}/${entry.slug}`} className="hover:underline hover:text-black text-neutral-700">
                    {entry.title}
                  </Link>
                  {"entries" in entry && entry.entries.length > 0 && (
                    <CollectionList collections={[entry as Collection]} isTopLevel={false} />
                  )}
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
}

