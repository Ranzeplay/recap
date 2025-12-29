import path from "node:path";
import { Noto_Serif_SC } from "next/font/google";
import Link from "next/link";
import CollectionList from "@/components/collectionList";
import NavbarTitleSetter from "@/components/navbarTitleSetter";
import Timeline from "@/components/timeline";
import type { Collection } from "@/models/collection";
import { TimelineMeta } from "@/models/timeline";
import {
  collectFilesRecursively,
  getCollectionMeta,
  getCollectionYears,
} from "@/utils/filesystem";

const notoSerif = Noto_Serif_SC({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
});

interface PageProps {
  year: string;
}

export async function generateStaticParams() {
  const years = await getCollectionYears();
  return years.map((year) => ({ year }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<PageProps>;
}) {
  const { year } = await params;
  const meta = await getCollectionMeta(year);
  const collectionTitle = meta?.title || year;

  return {
    title: `${collectionTitle} - Ranzeplay's Recap`,
  };
}

export default async function Page({ params }: { params: Promise<PageProps> }) {
  const { year } = await params;
  const CONTENT_DIR = path.join(process.cwd(), "content", year);

  const entries = await collectFilesRecursively(CONTENT_DIR);

  const meta = await getCollectionMeta(year);
  const collectionTitle = meta?.title || year;
  const collectionTimeline = meta?.timeline
    ? TimelineMeta.fromJSON(meta.timeline)
    : null;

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
        {(collectionTimeline?.events?.length || 0) > 0 && (
          <div className="flex flex-col gap-y-24">
            <h2 className={`text-3xl font-bold ${notoSerif.className}`}>
              Timeline
            </h2>
            <Timeline timeline={collectionTimeline ?? {} as TimelineMeta} />
          </div>
        )}
      </div>
    </>
  );
}
