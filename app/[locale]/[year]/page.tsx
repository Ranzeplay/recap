/** biome-ignore-all lint/security/noDangerouslySetInnerHtml: support multi-line remark */
import path from "node:path";
import { PencilRuler } from "lucide-react";
import { Noto_Sans_SC, Noto_Serif_SC } from "next/font/google";
import Link from "next/link";
import CollectionList from "@/components/collectionList";
import NavbarTitleSetter from "@/components/navbarTitleSetter";
import Timeline from "@/components/timeline";
import { type Locale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { buildLocalePath } from "@/lib/i18n/routing";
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

const notoSans = Noto_Sans_SC({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
});

interface PageParams {
  locale: Locale;
  year: string;
}

export async function generateStaticParams() {
  const years = await getCollectionYears();
  return locales.flatMap((locale) => years.map((year) => ({ locale, year })));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<PageParams>;
}) {
  const { year, locale } = await params;
  const meta = await getCollectionMeta(year);
  const collectionTitle = meta?.title || year;
  const dictionary = await getDictionary(locale);

  return {
    title: `${collectionTitle} - ${dictionary.common.brandFull}`,
  };
}

export default async function Page({
  params,
}: {
  params: Promise<PageParams>;
}) {
  const { year, locale } = await params;
  const CONTENT_DIR = path.join(process.cwd(), "content", year);

  const entries = await collectFilesRecursively(CONTENT_DIR);

  const meta = await getCollectionMeta(year);
  const collectionTitle = meta?.title || year;
  const collectionTimeline = meta?.timeline
    ? TimelineMeta.fromJSON(meta.timeline)
    : null;
  const dictionary = await getDictionary(locale);

  return (
    <>
      <NavbarTitleSetter
        title={collectionTitle}
        collection={year}
        collectionHref={buildLocalePath(locale, year)}
      />
      <div className="container mx-auto mt-16 mb-8 px-4 md:px-12 flex flex-col gap-y-24">
        <div className="flex flex-col gap-y-12">
          <h1 className={`text-5xl font-bold ${notoSerif.className}`}>
            {collectionTitle}
          </h1>

          {meta?.remark ? (
            <div
              className={`border border-gray-300 rounded-md p-4 bg-gray-50 flex flex-row gap-x-2 ${notoSans.className}`}
            >
              <PencilRuler />
              <div className="flex flex-col gap-y-2">
                <h4 className="text-neutral-800">
                  {dictionary.yearPage.remarkLabel}
                </h4>
                <p
                  className="text-neutral-500"
                  dangerouslySetInnerHTML={{
                    __html: meta.remark.replace(/\n/g, "<br />"),
                  }}
                ></p>
              </div>
            </div>
          ) : (
            <div className="h-1 w-full bg-neutral-300"></div>
          )}

          <div className="flex flex-col gap-y-8">
            <h2 className={`text-3xl font-bold ${notoSerif.className}`}>
              {dictionary.yearPage.articlesHeading}
            </h2>
            <ul className="ml-2 gap-y-2 flex flex-col">
              {entries.map((entry) => (
                <li key={entry.slug}>
                  <Link
                    href={buildLocalePath(locale, year, entry.slug)}
                    className="hover:underline hover:text-black text-neutral-700 w-fit"
                  >
                    {entry.title}
                  </Link>
                  {"entries" in entry && entry.entries.length > 0 && (
                    <CollectionList
                      collections={[entry as Collection]}
                      isTopLevel={false}
                      locale={locale}
                    />
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
        {(collectionTimeline?.events?.length || 0) > 0 && (
          <div className="flex flex-col gap-y-24">
            <h2 className={`text-3xl font-bold ${notoSerif.className}`}>
              {dictionary.yearPage.timelineHeading}
            </h2>
            <Timeline
              timeline={collectionTimeline ?? ({} as TimelineMeta)}
              locale={locale}
            />
          </div>
        )}
      </div>
    </>
  );
}
