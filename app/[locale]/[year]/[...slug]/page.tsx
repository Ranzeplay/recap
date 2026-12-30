import dayjs from "dayjs";
import { ArrowRight, ArrowUp, Calendar, Menu, PencilRuler } from "lucide-react";
import type { ComponentType } from "react";
import NotFound from "@/app/not-found";
import AnalyticsLink from "@/components/analyticsLink";
import ArticleContent from "@/components/articleContent";
import ArticleMetadata from "@/components/articleMetadata";
import AssetList from "@/components/assetList";
import MusicPlayer from "@/components/musicPlayer";
import NavbarTitleSetter from "@/components/navbarTitleSetter";
import ReturnToTop from "@/components/returnToTop";
import { ScrollReveal } from "@/components/scrollReveal";
import TimelineOverlay from "@/components/timelineOverlay";
import TableOfContents from "@/components/toc";
import { dayjsLocaleMap, type Locale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/getDictionary";
import type FrontMatter from "@/models/frontMatter";
import type { TimelineMeta } from "@/models/timeline";
import { getYearAssets } from "@/utils/assetMapper";
import {
  getAllMdxFiles,
  getCollectionMeta,
  getCollectionTimeline,
  getCollectionYears,
  orderArticles,
  type PageProps,
} from "@/utils/filesystem";
import { getFileTimes } from "@/utils/git";
import { resolveThemeSong } from "@/utils/resolve-theme-song";
import "dayjs/locale/zh-cn";
import type { Toc } from "@stefanprobst/rehype-extract-toc";
import { notoSans } from "@/app/fonts/sans";
import { notoSerif } from "@/app/fonts/serif";
import { buildLocalePath } from "@/lib/i18n/routing";
import { getSocialImagePath, socialMetadata } from "@/utils/social-metadata";

interface ArticlePageParams extends PageProps {
  locale: Locale;
}

export async function generateStaticParams() {
  const mdxFiles = getAllMdxFiles();
  return locales.flatMap((locale) =>
    mdxFiles.map((file) => ({
      locale,
      year: file.year,
      slug: file.slug,
    })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<ArticlePageParams>;
}) {
  const { year, slug, locale } = await params;
  const docPath = `${year}/${slug.join("/")}`;
  const dictionary = await getDictionary(locale);

  try {
    const module = await import(`@/content/${docPath}.mdx`);
    const frontmatter = module.frontmatter as FrontMatter;
    const title = `${frontmatter.title} - ${year} - ${dictionary.common.brandFull}`;
    const description =
      frontmatter.description || `A ${year} retrospective by Ranzeplay`;
    return {
      title,
      description,
      ...socialMetadata(
        getSocialImagePath(locale, year, ...slug),
        title,
        description,
      ),
    };
  } catch {
    const title = `${slug.join("/")} - ${year} - ${dictionary.common.brandFull}`;
    const description = `A ${year} retrospective by Ranzeplay`;
    return {
      title,
      description,
      ...socialMetadata(
        getSocialImagePath(locale, year, ...slug),
        title,
        description,
      ),
    };
  }
}

export async function ArticlePage({
  params,
}: {
  params: Promise<ArticlePageParams>;
}) {
  const { year, slug, locale } = await params;

  if (year.startsWith(".") || year.includes(".")) {
    return <NotFound />;
  }

  const dictionary = await getDictionary(locale);
  const dayjsLocale = dayjsLocaleMap[locale];
  const docPath = `${year}/${slug.join("/")}`;

  let Content: ComponentType | null = null;
  let toc: Toc = [];
  let frontmatter: FrontMatter | null = null;
  try {
    const module = await import(`@/content/${docPath}.mdx`);
    Content = module.default;
    toc = module.tableOfContents || [];
    frontmatter = module.frontmatter || null;
  } catch (e) {
    console.log(e);
    return <NotFound />;
  }

  let collectionTimeline: TimelineMeta | null = null;
  const collectionMeta = await getCollectionMeta(year);
  const themeSong = await resolveThemeSong(collectionMeta?.themeSong);
  const articles = getAllMdxFiles().filter((file) => file.year === year);
  const orderedArticles = orderArticles(
    articles.map((file) => ({
      slug: file.slug.join("/"),
      title: file.slug.join("/"),
    })),
    collectionMeta?.order,
  );
  const currentArticleIndex = orderedArticles.findIndex(
    (article) => article.slug === slug.join("/"),
  );
  const nextArticle =
    currentArticleIndex >= 0
      ? orderedArticles[currentArticleIndex + 1]
      : undefined;
  let nextReadingHref: string | null = null;
  let nextReadingLabel: string;

  if (nextArticle) {
    const nextArticleModule = await import(
      `@/content/${year}/${nextArticle.slug}.mdx`
    );
    const nextArticleFrontMatter = nextArticleModule.frontmatter as
      | FrontMatter
      | undefined;
    nextReadingHref = buildLocalePath(locale, year, nextArticle.slug);
    nextReadingLabel = nextArticleFrontMatter?.title || nextArticle.title;
  } else {
    const collectionYears = await getCollectionYears();
    const currentYearIndex = collectionYears.indexOf(year);
    const nextYear =
      currentYearIndex > 0 ? collectionYears[currentYearIndex - 1] : null;

    if (nextYear) {
      nextReadingHref = buildLocalePath(locale, nextYear);
      nextReadingLabel = `${dictionary.articlePage.nextYearLabel} ${nextYear}`;
    } else {
      nextReadingLabel = dictionary.articlePage.thankYou;
    }
  }

  const assets = articles.length === 1 ? await getYearAssets(year) : [];
  try {
    collectionTimeline = await getCollectionTimeline(year);
  } catch (_e) {
    // Ignore errors - collection timeline is optional
  }

  // Determine timestamps: use frontmatter values if available, fallback to git history
  const gitTimes = getFileTimes(`content/${docPath}.mdx`);
  const createdAtValue = frontmatter?.createdAt || gitTimes.createdAt;
  const updatedAtValue = frontmatter?.updatedAt || gitTimes.updatedAt;

  const formattedCreatedAt = dayjs(createdAtValue)
    .locale(dayjsLocale)
    .format(dictionary.articlePage.createdAtFormat);
  const formattedUpdatedAt = dayjs(updatedAtValue)
    .locale(dayjsLocale)
    .format(dictionary.articlePage.updatedAtFormat);

  return (
    <>
      <NavbarTitleSetter
        title={frontmatter?.title || ""}
        collection={year}
        collectionHref={buildLocalePath(locale, year)}
      />
      <main className="container mx-auto mt-6 sm:mt-8 lg:mt-16 mb-8 px-4 sm:px-6 md:px-12">
        <div className="flex gap-x-12 lg:gap-x-20">
          <div className="flex flex-col flex-1 min-w-0 *:max-w-4xl">
            {frontmatter && (
              <div className="mb-6 sm:mb-8 flex flex-col gap-y-3 sm:gap-y-4">
                <h1
                  className={`text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-serif ${notoSans.className} font-bold leading-tight`}
                >
                  {frontmatter.title}
                </h1>

                {formattedCreatedAt && (
                  <div
                    className={`flex flex-row gap-x-2 text-neutral-500 dark:text-neutral-400 items-center ${notoSans.className} animate-fade-in-up opacity-0 animation-delay-100`}
                  >
                    <Calendar size={20} />
                    <p>{formattedCreatedAt}</p>
                  </div>
                )}

                {frontmatter.description ? (
                  <div
                    className={`group/description border border-gray-200 dark:border-neutral-700 rounded-lg p-3 sm:p-4 bg-gray-50 dark:bg-neutral-900 flex flex-row gap-x-2 sm:gap-x-3 ${notoSans.className} animate-fade-in-up opacity-0 animation-delay-200 card-hover`}
                  >
                    <PencilRuler className="translate-y-1 shrink-0 w-4 h-4 sm:w-5 sm:h-5" />
                    <div className="flex flex-col gap-y-1.5 sm:gap-y-2 min-w-0">
                      <h4 className="text-neutral-800 dark:text-neutral-200 group-hover/description:text-neutral-950 dark:group-hover/description:text-neutral-100 transition-all duration-200 text-sm sm:text-base font-medium">
                        {dictionary.articlePage.descriptionLabel}
                      </h4>
                      <p className="text-neutral-500 dark:text-neutral-400 group-hover/description:text-neutral-800 dark:group-hover/description:text-neutral-200 transition-all duration-200 text-sm sm:text-base wrap-break-word">
                        {frontmatter.description}
                      </p>
                    </div>
                  </div>
                ) : (
                  <span className="border-2 border-gray-300 dark:border-neutral-500" />
                )}
              </div>
            )}

            <ArticleContent>
              {themeSong && (
                <div className="mb-8 lg:hidden">
                  <MusicPlayer
                    mobile
                    key={JSON.stringify(themeSong)}
                    song={themeSong}
                    labels={dictionary.musicPlayer}
                  />
                </div>
              )}
              <article
                lang="zh-CN"
                className={`article-content prose prose-neutral max-w-none *:[p]:indent-8 ${notoSerif.className} ${notoSerif.variable}`}
                style={{ fontFamily: notoSerif.style.fontFamily }}
              >
                {Content && <Content />}
              </article>
            </ArticleContent>

            <div className="mt-8 flex justify-end">
              {nextReadingHref ? (
                <AnalyticsLink
                  href={`${nextReadingHref}#top`}
                  source={`${year}/${slug.join("/")}`}
                  destination={nextReadingHref}
                  aria-label={
                    nextArticle
                      ? `${dictionary.articlePage.nextArticleLabel}: ${nextReadingLabel}`
                      : nextReadingLabel
                  }
                  title={nextReadingLabel}
                  className="inline-flex min-h-11 max-w-full items-center gap-2 font-medium text-neutral-700 transition-colors hover:text-black hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 dark:text-neutral-300 dark:hover:text-neutral-100"
                >
                  <ArrowRight
                    size={20}
                    className="shrink-0"
                    aria-hidden="true"
                  />
                  <span className="min-w-0 wrap-anywhere">
                    {nextReadingLabel}
                  </span>
                </AnalyticsLink>
              ) : (
                <p className="text-right text-neutral-500 dark:text-neutral-400">
                  {nextReadingLabel}
                </p>
              )}
            </div>

            {assets.length > 0 && (
              <div className="mt-12">
                <AssetList
                  year={year}
                  assets={assets}
                  labels={dictionary.assets}
                />
              </div>
            )}

            {formattedUpdatedAt && (
              <ScrollReveal animation="fade-in-up" delay={100}>
                <div
                  className={`mt-16 border-t pt-4 text-neutral-500 dark:text-neutral-300 border-t-neutral-200 dark:border-t-neutral-500 ${notoSans.className}`}
                >
                  {dictionary.articlePage.lastUpdatedPrefix}{" "}
                  {formattedUpdatedAt}
                </div>
              </ScrollReveal>
            )}

            {frontmatter && (
              <ScrollReveal animation="fade-in-up" delay={200}>
                <ArticleMetadata
                  props={{
                    ...frontmatter,
                    createdAt: createdAtValue,
                    updatedAt: updatedAtValue,
                  }}
                  labels={dictionary.articleMetadata}
                />
              </ScrollReveal>
            )}
          </div>
          <aside className="sticky top-20 w-56 lg:w-64 shrink-0 self-start max-lg:hidden">
            <div
              className={`flex flex-col gap-y-8 ${themeSong ? "fixed top-20 bottom-4 w-56 lg:w-64" : "max-h-[calc(100dvh-6rem)]"}`}
            >
              <div className="min-h-0 overflow-y-auto">
                <TableOfContents
                  toc={toc ?? []}
                  collectionTimelineJson={JSON.stringify(collectionTimeline)}
                  showTimelineControl={
                    !!collectionTimeline && collectionTimeline.events.length > 0
                  }
                  locale={locale}
                  labels={dictionary.toc}
                  timelineOverlayLabels={dictionary.timelineOverlay}
                />
              </div>
              {themeSong && (
                <div className="mt-auto max-h-[50%] shrink-0 overflow-y-auto pb-12">
                  <MusicPlayer
                    key={JSON.stringify(themeSong)}
                    song={themeSong}
                    labels={dictionary.musicPlayer}
                  />
                </div>
              )}
            </div>
          </aside>
        </div>
      </main>
      <div className="fixed bottom-6 right-4 sm:bottom-8 sm:right-8 lg:hidden inline-flex flex-col gap-y-2 z-50 safe-area-inset-bottom">
        <ReturnToTop
          thresholdPercentage={15}
          className="shadow-md bg-black text-white rounded-full p-3 hover:bg-gray-800 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700 transition-colors cursor-pointer"
          ariaLabel={dictionary.toc.backToTopLabel}
        >
          <ArrowUp size={16} />
        </ReturnToTop>
        {collectionTimeline && collectionTimeline.events.length > 0 && (
          <TimelineOverlay
            timelineEnc={JSON.stringify(collectionTimeline)}
            className="shadow-md bg-black text-white rounded-full p-3 hover:bg-gray-800 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700 transition-colors cursor-pointer"
            locale={locale}
            labels={dictionary.timelineOverlay}
            ariaLabel={dictionary.timelineOverlay.buttonLabel}
          >
            <Menu size={16} />
          </TimelineOverlay>
        )}
      </div>
    </>
  );
}

export default ArticlePage;
