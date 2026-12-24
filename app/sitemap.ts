import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n/config";
import { buildLocalePath } from "@/lib/i18n/routing";
import { getAllMdxFiles, getCollectionYears } from "@/utils/filesystem";

export const dynamic = "force-static";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL as string;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const years = await getCollectionYears();
  const articles = getAllMdxFiles();
  const paths = locales.flatMap((locale) => [
    buildLocalePath(locale),
    buildLocalePath(locale, "collections"),
    buildLocalePath(locale, "changelog"),
    ...years.map((year) => buildLocalePath(locale, year)),
    ...articles.map(({ year, slug }) => buildLocalePath(locale, year, slug)),
  ]);

  return paths.map((path) => ({
    url: new URL(
      path.replace(/^\//, ""),
      `${siteUrl.replace(/\/$/, "")}/`,
    ).toString(),
    changeFrequency: "weekly",
    priority: path.endsWith("/collections") ? 0.7 : 0.8,
  }));
}
