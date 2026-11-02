import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import type { Article, Collection, CollectionMeta } from "@/models/collection";
import { TimelineMeta } from "@/models/timeline";

export interface PageProps {
  year: string;
  slug: string[];
}

/**
 * Recursively gets all MDX files from the content directory
 * and returns parameters for static generation
 */
export function getAllMdxFiles(): PageProps[] {
  const params: PageProps[] = [];
  const CONTENT_DIR = path.join(process.cwd(), "content");

  function traverseDir(dir: string, basePath: string[] = []): void {
    const entries = fs.readdirSync(dir, { withFileTypes: true });

    for (const entry of entries) {
      if (entry.isDirectory()) {
        traverseDir(path.join(dir, entry.name), [...basePath, entry.name]);
      } else if (entry.name.endsWith(".mdx")) {
        const fileName = entry.name.replace(".mdx", "");
        const model = {
          year: basePath[0],
          slug:
            fileName === "index" && basePath.length > 1
              ? basePath.slice(1)
              : basePath.length > 0
                ? [...basePath.slice(1), fileName]
                : [fileName],
        };

        if (model.year && model.slug.length > 0) {
          params.push(model);
        }
      }
    }
  }

  traverseDir(CONTENT_DIR);
  return params;
}

/**
 * Reads the collection meta.json file for a given year
 * and returns the timeline metadata if available
 */
export async function getCollectionTimeline(
  year: string,
): Promise<TimelineMeta | null> {
  const collectionMetaPath = path.join(
    process.cwd(),
    "content",
    year,
    "meta.json",
  );

  try {
    const metaContent = await fs.promises.readFile(collectionMetaPath, "utf-8");
    const meta = JSON.parse(metaContent) as {
      timeline?: TimelineMeta;
    };
    if (meta.timeline) {
      return TimelineMeta.fromJSON(meta.timeline);
    }
  } catch (_e) {
    // Ignore errors - collection timeline is optional
  }

  return null;
}

/**
 * Gets all collection years from the content directory
 */
export async function getCollectionYears(): Promise<string[]> {
  const CONTENT_DIR = path.join(process.cwd(), "content");
  const entries = await fs.promises.readdir(CONTENT_DIR, {
    withFileTypes: true,
  });
  return entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort((a, b) => parseInt(b, 10) - parseInt(a, 10));
}

/**
 * Recursively collects files from a directory
 */
export async function collectFilesRecursively(
  dirPath: string,
  basePath = "",
): Promise<(Collection | Article)[]> {
  const entries: (Collection | Article)[] = [];
  const items = await fs.promises.readdir(dirPath, { withFileTypes: true });

  for (const item of items) {
    const fullPath = path.join(dirPath, item.name);

    if (item.isDirectory()) {
      if (item.name === "assets") continue;
      const subEntries = await collectFilesRecursively(
        fullPath,
        `${basePath}${item.name}/`,
      );
      entries.push(...subEntries);
    } else if (item.name.endsWith(".md") || item.name.endsWith(".mdx")) {
      const content = await fs.promises.readFile(fullPath, "utf-8");
      const { data } = matter(content);

      entries.push({
        slug: `${basePath}${item.name.replace(/\.mdx?$/, "")}`,
        title: data.title || item.name,
      });
    }
  }

  return entries.sort((a, b) => a.slug.localeCompare(b.slug, "en"));
}

/** Apply the same editorial order to the archive and the year page. */
export function orderArticles<T extends Article>(
  entries: T[],
  order: string[] = [],
): T[] {
  const positions = new Map(order.map((slug, index) => [slug, index]));
  return [...entries].sort(
    (a, b) =>
      (positions.get(a.slug) ?? Infinity) -
        (positions.get(b.slug) ?? Infinity) ||
      a.slug.localeCompare(b.slug, "en"),
  );
}

/**
 * Reads collection metadata from meta.json file
 */
export async function getCollectionMeta(
  year: string,
): Promise<CollectionMeta | null> {
  const collectionMetaPath = path.join(
    process.cwd(),
    "content",
    year,
    "meta.json",
  );

  try {
    const metaContent = await fs.promises.readFile(collectionMetaPath, "utf-8");
    return JSON.parse(metaContent) as CollectionMeta;
  } catch {
    return null;
  }
}

/**
 * Gets all collections with their metadata and entries
 */
export async function getCollections(): Promise<Collection[]> {
  const collections: Collection[] = [];
  const CONTENT_DIR = path.join(process.cwd(), "content");

  const dirs = await fs.promises.readdir(CONTENT_DIR, { withFileTypes: true });

  for (const dir of dirs) {
    if (!dir.isDirectory()) continue;

    const collectionPath = path.join(CONTENT_DIR, dir.name);
    const entries = await collectFilesRecursively(collectionPath);

    const meta = await getCollectionMeta(dir.name);
    const collectionTitle = meta?.title || dir.name;

    collections.push({
      slug: dir.name,
      title: collectionTitle,
      entries: orderArticles(entries, meta?.order),
    });
  }

  collections.sort((a, b) => parseInt(b.slug, 10) - parseInt(a.slug, 10));

  return collections;
}
