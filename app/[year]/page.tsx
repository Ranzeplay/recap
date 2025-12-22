import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { Noto_Serif_SC } from "next/font/google";
import Link from "next/link";
import CollectionList from "@/components/collectionList";
import NavbarTitleSetter from "@/components/navbarTitleSetter";
import Timeline from "@/components/timeline";
import type { Article, Collection } from "@/models/collection";
import { TimelineEvent, TimelineMeta } from "@/models/timeline";

const notoSerif = Noto_Serif_SC({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
});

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

const exampleTimeline = new TimelineMeta(
  "Example Timeline",
  "example-timeline",
  [
    new TimelineEvent(
      "event-1",
      "event-1-fragment",
      "Category A",
      "Event One",
      2024,
      1,
      15,
    ),
    new TimelineEvent(
      "event-2",
      "event-2-fragment",
      "Category B",
      "Event Two",
      2024,
      3,
      10,
    ),
    new TimelineEvent(
      "event-3",
      "event-3-fragment",
      "Category A",
      "Event Three",
      2024,
      6,
      5,
    ),
  ],
);

export default async function Page({ params }: { params: Promise<PageProps> }) {
  const { year } = await params;
  const CONTENT_DIR = path.join(process.cwd(), "content", year);

  const entries = await collectFilesRecursively(CONTENT_DIR);

  const collectionMetaPath = path.join(CONTENT_DIR, "meta.json");
  let collectionTitle = year;

  try {
    const metaContent = await fs.readFile(collectionMetaPath, "utf-8");
    const meta = JSON.parse(metaContent) as { title?: string };
    if (meta.title) {
      collectionTitle = meta.title;
    }
  } catch {
    // If meta.json doesn't exist or is invalid, we just use the directory name
  }

  return (
    <>
      <NavbarTitleSetter title={collectionTitle} />
      <div className="container mx-auto mt-16 mb-8 px-4 md:px-12 flex flex-col gap-y-24">
        <div className="flex flex-col gap-y-12">
          <h1 className={`text-5xl font-bold ${notoSerif.className}`}>
            {collectionTitle}
          </h1>

          <div className="h-1 w-full bg-neutral-300"></div>

          <h2 className={`text-3xl font-bold ${notoSerif.className}`}>
            Articles
          </h2>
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
        <div className="flex flex-col gap-y-24">
          <h2 className={`text-3xl font-bold ${notoSerif.className}`}>
            Timeline
          </h2>
          <Timeline timeline={exampleTimeline} />
        </div>
      </div>
    </>
  );
}
