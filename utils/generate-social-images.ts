import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import sharp from "sharp";

const root = process.cwd();
const contentDir = path.join(root, "content");
const outputDir = path.join(root, "public", "og");
const locales = ["en-us", "zh-cn"];
const width = 1200;
const height = 630;

interface SocialCard {
  path: string[];
  title: string;
  subtitle: string;
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function wrapTitle(title: string, maxWidth = 27): string[] {
  const words = title.trim().split(/\s+/);
  const lines: string[] = [];
  let line = "";

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    const displayWidth = Array.from(candidate).reduce(
      (total, character) =>
        total + ((character.codePointAt(0) ?? 0) > 0x2e80 ? 1 : 0.55),
      0,
    );

    if (line && displayWidth > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);

  if (lines.length > 3) {
    lines.length = 3;
    lines[2] = `${Array.from(lines[2])
      .slice(0, maxWidth - 1)
      .join("")}…`;
  }

  return lines.length > 0 ? lines : ["Ranzeplay's Recap"];
}

function createSvg(title: string, subtitle: string): string {
  const titleLines = wrapTitle(title)
    .map(
      (line, index) =>
        `<text x="92" y="${285 + index * 76}" class="title">${escapeXml(line)}</text>`,
    )
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <defs>
      <linearGradient id="background" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#111827"/>
        <stop offset="1" stop-color="#172554"/>
      </linearGradient>
      <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#38bdf8"/>
        <stop offset="1" stop-color="#a78bfa"/>
      </linearGradient>
    </defs>
    <style>
      text { font-family: Arial, "Noto Sans SC", sans-serif; }
      .brand { fill: #cbd5e1; font-size: 24px; font-weight: 700; letter-spacing: 3px; }
      .eyebrow { fill: #7dd3fc; font-size: 18px; font-weight: 700; letter-spacing: 4px; }
      .title { fill: #f8fafc; font-size: 64px; font-weight: 700; }
      .subtitle { fill: #cbd5e1; font-size: 24px; }
    </style>
    <rect width="${width}" height="${height}" fill="url(#background)"/>
    <circle cx="1050" cy="96" r="220" fill="#2563eb" opacity=".12"/>
    <circle cx="1050" cy="96" r="150" fill="#38bdf8" opacity=".08"/>
    <rect x="36" y="36" width="1128" height="558" rx="28" fill="none" stroke="#64748b" stroke-opacity=".35"/>
    <rect x="92" y="112" width="72" height="5" rx="2.5" fill="url(#accent)"/>
    <text x="92" y="88" class="brand">RANZEPLAY'S RECAP</text>
    <text x="92" y="165" class="eyebrow">YEAR IN REVIEW</text>
    ${titleLines}
    <text x="92" y="514" class="subtitle">${escapeXml(subtitle)}</text>
  </svg>`;
}

async function* walkMdx(directory: string): AsyncGenerator<string> {
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) yield* walkMdx(filename);
    else if (entry.isFile() && /\.mdx?$/i.test(entry.name)) yield filename;
  }
}

async function readCollectionTitle(year: string): Promise<string> {
  const filename = path.join(contentDir, year, "meta.json");
  try {
    const metadata = JSON.parse(await fs.readFile(filename, "utf8")) as {
      title?: unknown;
    };
    return typeof metadata.title === "string" && metadata.title
      ? metadata.title
      : year;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return year;
    throw error;
  }
}

async function collectCards(): Promise<SocialCard[]> {
  const cards: SocialCard[] = [
    {
      path: ["default"],
      title: "Ranzeplay's Recap",
      subtitle: "Yearly retrospective hub by Ranzeplay",
    },
  ];
  const years = (await fs.readdir(contentDir, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);

  for (const locale of locales) {
    const brand =
      locale === "zh-cn" ? "Ranzeplay 的年度回顾" : "Ranzeplay's Recap";
    cards.push(
      {
        path: [locale, "home"],
        title: brand,
        subtitle:
          locale === "zh-cn" ? "年度回顾 · Ranzeplay" : "Yearly retrospective",
      },
      {
        path: [locale, "collections"],
        title: locale === "zh-cn" ? "合集" : "Collections",
        subtitle: brand,
      },
    );

    for (const year of years) {
      const collectionTitle = await readCollectionTitle(year);
      cards.push({
        path: [locale, year],
        title: collectionTitle,
        subtitle: `${year} · ${brand}`,
      });
    }
  }

  for await (const filename of walkMdx(contentDir)) {
    const relativePath = path.relative(contentDir, filename);
    const segments = relativePath.split(path.sep);
    const year = segments.shift();
    const fileName = segments.pop();
    if (!year || !fileName) continue;

    const stem = fileName.replace(/\.mdx?$/i, "");
    const slugSegments =
      stem === "index" && segments.length > 0 ? segments : [...segments, stem];
    if (slugSegments.length === 0) continue;

    const source = await fs.readFile(filename, "utf8");
    const frontmatter = matter(source).data;
    const title =
      typeof frontmatter.title === "string" && frontmatter.title.trim()
        ? frontmatter.title.trim()
        : slugSegments.join("/");
    const subtitle =
      typeof frontmatter.description === "string" &&
      frontmatter.description.trim()
        ? frontmatter.description.trim()
        : `${year} · Ranzeplay's Recap`;

    for (const locale of locales) {
      cards.push({
        path: [locale, year, ...slugSegments],
        title,
        subtitle,
      });
    }
  }

  return cards;
}

const cards = await collectCards();
await fs.rm(outputDir, { recursive: true, force: true });
await Promise.all(
  cards.map(async ({ path: segments, title, subtitle }) => {
    const outputPath = path.join(outputDir, ...segments.slice(0, -1));
    const filename = `${path.join(outputDir, ...segments)}.png`;
    await fs.mkdir(outputPath, { recursive: true });
    await sharp(Buffer.from(createSvg(title, subtitle)))
      .png({ compressionLevel: 9 })
      .toFile(filename);
  }),
);
console.log(`Generated ${cards.length} Open Graph and Twitter images.`);
