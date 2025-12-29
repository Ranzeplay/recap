import dayjs from "dayjs";
import { ArrowUp, Calendar, Menu, PencilRuler } from "lucide-react";
import NotFound from "@/app/not-found";
import ArticleMetadata from "@/components/articleMetadata";
import NavbarTitleSetter from "@/components/navbarTitleSetter";
import TableOfContents from "@/components/toc";
import type FrontMatter from "@/models/frontMatter";

import "./page.css";
import { Noto_Sans_SC, Noto_Serif_SC } from "next/font/google";
import ReturnToTop from "@/components/returnToTop";
import TimelineOverlay from "@/components/timelineOverlay";
import type { TimelineMeta } from "@/models/timeline";
import {
  getAllMdxFiles,
  getCollectionTimeline,
  type PageProps,
} from "@/utils/filesystem";

const notoSans = Noto_Sans_SC({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
});

const notoSerif = Noto_Serif_SC({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
});

export async function generateStaticParams() {
  return getAllMdxFiles();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<PageProps>;
}) {
  const { year, slug } = await params;
  const docPath = `${year}/${slug.join("/")}`;

  try {
    const module = await import(`@/content/${docPath}.mdx`);
    const frontmatter = module.frontmatter as FrontMatter;
    return {
      title: `${frontmatter.title} - ${year} - Ranzeplay's Recap`,
    };
  } catch {
    return {
      title: `${slug.join("/")} - ${year} - Ranzeplay's Recap`,
    };
  }
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<PageProps>;
}) {
  const { year, slug } = await params;

  // Filter out non-content paths (e.g., .well-known, favicon.ico, etc.)
  if (year.startsWith(".") || year.includes(".")) {
    return <NotFound />;
  }

  const docPath = `${year}/${slug.join("/")}`;

  // Direct static import - Next.js will handle this at build time
  // biome-ignore lint/suspicious/noExplicitAny: dynamic import result
  let Content: any,
    // biome-ignore lint/suspicious/noExplicitAny: dynamic import result
    toc: any = [],
    // biome-ignore lint/style/noNonNullAssertion: frontmatter can be null
    frontmatter: FrontMatter = null!;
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
  try {
    collectionTimeline = await getCollectionTimeline(year);
  } catch (_e) {
    // Ignore errors - collection timeline is optional
  }

  return (
    <>
      <NavbarTitleSetter title={frontmatter?.title || ""} />
      <div className="container mx-auto mt-8 lg:mt-16 mb-8 px-4 md:px-12">
        <div className="flex gap-x-20">
          <div className="flex flex-col flex-1 min-w-0 *:max-w-4xl">
            {frontmatter && (
              <div className="mb-8 flex flex-col gap-y-4">
                <h1
                  className={`text-3xl sm:text-4xl lg:text-5xl font-serif ${notoSerif.className} font-bold`}
                >
                  {frontmatter.title}
                </h1>

                {frontmatter.createdAt && (
                  <div
                    className={`flex flex-row gap-x-2 text-neutral-500 items-center ${notoSans.className}`}
                  >
                    <Calendar size={20} />
                    <p>{dayjs(frontmatter.createdAt).format("MMMM D, YYYY")}</p>
                  </div>
                )}

                {frontmatter.description ? (
                  <div
                    className={`border border-gray-300 rounded-md p-4 bg-gray-50 flex flex-row gap-x-2 ${notoSans.className}`}
                  >
                    <PencilRuler className="translate-y-1" />
                    <div className="flex flex-col gap-y-2">
                      <h4 className="text-neutral-800">Description</h4>
                      <p className="text-neutral-500">
                        {frontmatter.description}
                      </p>
                    </div>
                  </div>
                ) : (
                  <span className="border-2 border-gray-300" />
                )}
              </div>
            )}

            <article
              className={`prose prose-neutral max-w-none ${notoSerif.className}`}
            >
              <Content />
            </article>

            {frontmatter?.updatedAt && (
              <div
                className={`mt-16 border-t pt-4 text-neutral-500 ${notoSans.className}`}
              >
                Last updated at{" "}
                {dayjs(frontmatter.updatedAt).format("MMMM D, YYYY HH:mm")}
              </div>
            )}

            <ArticleMetadata props={frontmatter} />
          </div>
          <aside className="sticky top-30 h-fit w-64 shrink-0 max-lg:hidden flex flex-col gap-y-8">
            <TableOfContents
              toc={toc ?? []}
              collectionTimelineJson={JSON.stringify(collectionTimeline)}
              showTimelineControl={!!collectionTimeline && collectionTimeline.events.length > 0}
            />
          </aside>
        </div>
      </div>
      <div className="fixed bottom-8 right-8 md:hidden inline-flex flex-col gap-y-2 z-50">
        <ReturnToTop
          thresholdPercentage={15}
          className="shadow-md bg-black text-white rounded-full p-3 hover:bg-gray-800 transition-colors cursor-pointer"
        >
          <ArrowUp size={16} />
        </ReturnToTop>
        <TimelineOverlay
          timelineEnc={JSON.stringify(collectionTimeline)}
          className="shadow-md bg-black text-white rounded-full p-3 hover:bg-gray-800 transition-colors cursor-pointer"
        >
          <Menu size={16} />
        </TimelineOverlay>
      </div>
    </>
  );
}
