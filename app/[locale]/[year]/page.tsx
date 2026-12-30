/** biome-ignore-all lint/security/noDangerouslySetInnerHtml: support multi-line remark */
import path from "node:path";
import { PencilRuler } from "lucide-react";
import Link from "next/link";
import { notoSans } from "@/app/fonts/sans";
import { notoSerif } from "@/app/fonts/serif";
import AssetList from "@/components/assetList";
import CollectionList from "@/components/collectionList";
import {
  DesktopNavbarMusicPlayer,
  YearIndexMusicPlayer,
} from "@/components/musicPlayer";
import NavbarTitleSetter from "@/components/navbarTitleSetter";
import { ScrollReveal } from "@/components/scrollReveal";
import Timeline from "@/components/timeline";
import { type Locale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { buildLocalePath } from "@/lib/i18n/routing";
import type { Collection } from "@/models/collection";
import { TimelineMeta } from "@/models/timeline";
import { getYearAssets } from "@/utils/assetMapper";
import {
  collectFilesRecursively,
  getCollectionMeta,
  getCollectionYears,
  orderArticles,
} from "@/utils/filesystem";
import { getSocialImagePath, socialMetadata } from "@/utils/social-metadata";
import { ArticlePage } from "./[...slug]/page";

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
  const files = await collectFilesRecursively(
    path.join(process.cwd(), "content", year),
  );
  const entries = orderArticles(files, meta?.order);
  if (
    entries.length === 1 &&
    entries[0].slug === "index" &&
    !meta?.timeline?.events?.length
  ) {
    const articleModule = await import(`@/content/${year}/index.mdx`);
    const articleFrontmatter = articleModule.frontmatter as
      | { title?: string; description?: string }
      | undefined;
    const articleTitle = articleFrontmatter?.title || meta?.title || year;
    const articleDescription =
      articleFrontmatter?.description || `A ${year} retrospective by Ranzeplay`;
    const dictionary = await getDictionary(locale);
    const title = `${articleTitle} - ${year} - ${dictionary.common.brandFull}`;
    return {
      title,
      description: articleDescription,
      ...socialMetadata(
        getSocialImagePath(locale, year, "index"),
        title,
        articleDescription,
      ),
    };
  }
  const collectionTitle = meta?.title || year;
  const dictionary = await getDictionary(locale);
  const title = `${collectionTitle} - ${dictionary.common.brandFull}`;
  const description = `Explore the ${year} yearly retrospective by Ranzeplay`;

  return {
    title,
    description,
    ...socialMetadata(getSocialImagePath(locale, year), title, description),
  };
}

export default async function Page({
  params,
}: {
  params: Promise<PageParams>;
}) {
  const { year, locale } = await params;
  const CONTENT_DIR = path.join(process.cwd(), "content", year);

  const files = await collectFilesRecursively(CONTENT_DIR);
  const meta = await getCollectionMeta(year);
  const entries = orderArticles(files, meta?.order);
  if (
    entries.length === 1 &&
    entries[0].slug === "index" &&
    !meta?.timeline?.events?.length
  ) {
    return ArticlePage({
      params: Promise.resolve({ locale, year, slug: ["index"] }),
    });
  }

  const assets = await getYearAssets(year);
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
      <DesktopNavbarMusicPlayer labels={dictionary.musicPlayer} />
      <div className="container mx-auto mt-8 sm:mt-12 lg:mt-16 mb-8 px-4 sm:px-6 md:px-12 flex flex-col gap-y-12 sm:gap-y-16 lg:gap-y-24">
        <div className="flex flex-col gap-y-8 sm:gap-y-12">
          <h1
            className={`text-3xl sm:text-4xl lg:text-5xl font-bold ${notoSans.className} tracking-tight animate-fade-in-up opacity-0`}
          >
            {collectionTitle}
          </h1>

          {meta?.remark ? (
            <div
              className={`border border-gray-300 dark:border-neutral-700 rounded-xl p-3 sm:p-4 bg-gray-50 dark:bg-neutral-900 flex flex-row gap-x-2 sm:gap-x-3 ${notoSans.className} animate-fade-in-up opacity-0 animation-delay-100 card-hover`}
            >
              <PencilRuler className="shrink-0 w-4 h-4 sm:w-5 sm:h-5" />
              <div className="flex flex-col gap-y-1.5 sm:gap-y-2 min-w-0">
                <h4 className="text-neutral-800 dark:text-neutral-200 text-sm sm:text-base font-medium">
                  {dictionary.yearPage.remarkLabel}
                </h4>
                <p
                  className="text-neutral-500 dark:text-neutral-400 text-sm sm:text-base overflow-wrap-break-word"
                  dangerouslySetInnerHTML={{
                    __html: meta.remark.replace(/\n/g, "<br />"),
                  }}
                ></p>
              </div>
            </div>
          ) : (
            <div className="h-0.5 sm:h-1 w-full bg-neutral-300"></div>
          )}

          <YearIndexMusicPlayer labels={dictionary.musicPlayer} />

          <div className="flex flex-col gap-y-4 sm:gap-y-6 lg:gap-y-8">
            <h2
              className={`text-2xl sm:text-3xl font-bold ${notoSerif.className} animate-fade-in-up opacity-0 animation-delay-200`}
            >
              {dictionary.yearPage.articlesHeading}
            </h2>
            <ul className="ml-2 gap-y-2 sm:gap-y-3 flex flex-col">
              {entries.map((entry, index) => (
                <ScrollReveal
                  key={entry.slug}
                  animation="fade-in-left"
                  delay={index * 50}
                  className=""
                >
                  <li>
                    <Link
                      href={buildLocalePath(locale, year, entry.slug)}
                      className="link-underline hover:text-black dark:hover:text-neutral-100 text-neutral-700 dark:text-neutral-300 w-fit transition-colors"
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
                </ScrollReveal>
              ))}
            </ul>
          </div>
        </div>
        {(collectionTimeline?.events?.length || 0) > 0 && (
          <ScrollReveal animation="fade-in-up" delay={100}>
            <div className="flex flex-col gap-y-8 sm:gap-y-6 lg:gap-y-12">
              <h2
                className={`text-2xl sm:text-3xl font-bold ${notoSerif.className}`}
              >
                {dictionary.yearPage.timelineHeading}
              </h2>
              <Timeline
                timeline={collectionTimeline ?? ({} as TimelineMeta)}
                locale={locale}
              />
            </div>
          </ScrollReveal>
        )}
        <AssetList year={year} assets={assets} labels={dictionary.assets} />
      </div>
    </>
  );
}
