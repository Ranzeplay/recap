import { locales } from "@/lib/i18n/config";
import { getAllMdxFiles, getCollectionYears } from "@/utils/filesystem";
import {
  articleCard,
  collectionCard,
  localeBrand,
  socialImage,
} from "@/utils/social-image";

export const dynamic = "force-static";

export async function generateStaticParams() {
  const years = await getCollectionYears();
  const articles = getAllMdxFiles();
  return [
    { card: ["default.png"] },
    ...locales.flatMap((locale) => [
      ...["home", "collections", ...years].map((name) => ({
        card: [locale, `${name}.png`],
      })),
      ...articles.map(({ year, slug }) => ({
        card: [locale, year, ...slug.slice(0, -1), `${slug.at(-1)}.png`],
      })),
    ]),
  ];
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ card: string[] }> },
) {
  const { card } = await params;
  if (
    card.some(
      (part) => !part || part === "." || part === ".." || /[/\\]/.test(part),
    )
  ) {
    return new Response("Not found", { status: 404 });
  }
  if (card.length === 1 && card[0] === "default.png") {
    return socialImage("Ranzeplay's Recap", "A little record of the years");
  }
  const [locale, ...parts] = card;
  if (
    !locales.some((value) => value === locale) ||
    parts.length === 0 ||
    !parts.at(-1)?.endsWith(".png")
  ) {
    return new Response("Not found", { status: 404 });
  }
  parts[parts.length - 1] = parts[parts.length - 1].slice(0, -4);
  if (parts.some((part) => !part || part === "." || part === "..")) {
    return new Response("Not found", { status: 404 });
  }
  const [year, ...slug] = parts;
  const brand = localeBrand(locale);
  if (parts.length === 1 && year === "home") {
    return socialImage(
      brand,
      locale === "zh-cn"
        ? "记录生活里的点点滴滴"
        : "A little record of the years",
    );
  }
  if (parts.length === 1 && year === "collections") {
    return socialImage(locale === "zh-cn" ? "合集" : "Collections", brand);
  }
  const { title, subtitle } = slug.length
    ? await articleCard(year, slug)
    : await collectionCard(locale, year);
  return socialImage(title, subtitle);
}
