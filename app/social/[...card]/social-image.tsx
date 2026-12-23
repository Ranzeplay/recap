import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { ImageResponse } from "next/og";
import { SocialCardImage } from "./social-card-image";

export const socialImageSize = { width: 1200, height: 630 };

const favicon = fs.readFile(
  path.join(process.cwd(), "app/favicon.ico"),
  "base64",
);

// ImageResponse needs font bytes; next/font exposes CSS rather than those bytes.
// Request only the glyphs used by each card from the same Google font as the site.
const fontCache = new Map<string, Promise<ArrayBuffer[]>>();

function cardFonts(text: string): Promise<ArrayBuffer[]> {
  const characters = [...new Set(`${text}…`)].sort().join("");
  let pending = fontCache.get(characters);
  if (!pending) {
    pending = (async () => {
      const cssUrl = new URL("https://fonts.googleapis.com/css2");
      cssUrl.searchParams.set("family", "Noto Sans SC:wght@400;700");
      cssUrl.searchParams.set("text", characters);
      const response = await fetch(cssUrl, {
        headers: { "User-Agent": "Mozilla/5.0 (compatible)" },
      });
      if (!response.ok)
        throw new Error(`Font stylesheet: HTTP ${response.status}`);
      const css = await response.text();
      const urls = [
        ...css.matchAll(
          /url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\) format\(['"](?:truetype|opentype)['"]\)/g,
        ),
      ].map((match) => match[1]);
      if (urls.length !== 2)
        throw new Error("Google Fonts did not return both card fonts");
      return Promise.all(
        urls.map(async (url) => {
          const font = await fetch(url);
          if (!font.ok) throw new Error(`Card font: HTTP ${font.status}`);
          return font.arrayBuffer();
        }),
      );
    })();
    fontCache.set(characters, pending);
  }
  return pending;
}

export async function socialImage(title: string, subtitle: string) {
  const [[regular, bold], icon] = await Promise.all([
    cardFonts(`${title}${subtitle}`),
    favicon,
  ]);
  return new ImageResponse(
    <SocialCardImage
      title={title}
      subtitle={subtitle}
      favicon={`data:image/png;base64,${icon}`}
    />,
    {
      ...socialImageSize,
      fonts: [
        { name: "Noto Sans SC", data: regular, weight: 400, style: "normal" },
        { name: "Noto Sans SC", data: bold, weight: 700, style: "normal" },
      ],
    },
  );
}

export function localeBrand(locale: string) {
  return locale === "zh-cn" ? "Ranzeplay 的年度回顾" : "Ranzeplay's Recap";
}

export async function collectionCard(locale: string, year: string) {
  const filename = path.join(process.cwd(), "content", year, "meta.json");
  let title = year;
  try {
    const metadata = JSON.parse(await fs.readFile(filename, "utf8"));
    if (typeof metadata.title === "string" && metadata.title)
      title = metadata.title;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  const brand = localeBrand(locale);
  return {
    title,
    subtitle: title.includes(year) ? brand : `${year} · ${brand}`,
  };
}

export async function articleCard(year: string, slug: string[]) {
  const base = path.join(process.cwd(), "content", year, ...slug);
  let source: string;
  try {
    source = await fs.readFile(`${base}.mdx`, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    source = await fs.readFile(path.join(base, "index.mdx"), "utf8");
  }
  const data = matter(source).data;
  const title =
    typeof data.title === "string" && data.title.trim()
      ? data.title.trim()
      : slug.join("/");
  const subtitle =
    typeof data.description === "string" && data.description.trim()
      ? data.description.trim()
      : `${title.includes(year) ? "" : `${year} · `}Ranzeplay's Recap`;
  return { title, subtitle };
}
