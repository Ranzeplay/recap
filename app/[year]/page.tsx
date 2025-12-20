import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import Link from "next/link";
import CollectionList from "@/components/collectionList";
import type { Article, Collection } from "@/models/collection";

interface PageProps {
  year: string;
}

export async function generateStaticParams() {
  const params: PageProps[] = [];
  const CONTENT_DIR = path.join(process.cwd(), "content");

  const entries = await fs.readdir(CONTENT_DIR, { withFileTypes: true });

  for (const entry of entries) {
    params.push({ year: entry.name });
  }

  return params;
}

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

export default async function Page({ params }: { params: Promise<PageProps> }) {
  const { year } = await params;
  const CONTENT_DIR = path.join(process.cwd(), "content", year);

  const entries = await collectFilesRecursively(CONTENT_DIR);

  return (
    <div className="container mx-auto mt-16 mb-8 px-12">
      <div className="flex flex-col gap-y-12">
        <h1 className="text-5xl font-bold font-serif">{year}</h1>
        <ul className="ml-2 gap-y-2 flex flex-col">
          {entries.map((entry) => (
            <li key={entry.slug}>
              <Link
                href={`/${year}/${entry.slug}`}
                className="hover:underline hover:text-black text-neutral-700 w-fit"
              >
                {entry.title}
              </Link>
              {"entries" in entry && entry.entries.length > 0 && (
                <CollectionList
                  collections={[entry as Collection]}
                  isTopLevel={false}
                />
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
