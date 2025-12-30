import fs from "node:fs";
import path from "node:path";
import { type NextRequest, NextResponse } from "next/server";
import { locales, type Locale } from "@/lib/i18n/config";
import {
  getDefaultConfig,
  getYearAssets,
  isValidAssetPath,
  resolveAssetPath,
} from "@/utils/assetMapper";
import { getAllMdxFiles } from "@/utils/filesystem";

export const dynamic = "force-static";

export async function generateStaticParams() {
  const mdxFiles = getAllMdxFiles();
  const params: Array<{
    locale: Locale;
    year: string;
    slug: string;
    assetPath: string[];
  }> = [];

  for (const locale of locales) {
    for (const file of mdxFiles) {
      const year = file.year as string;
      const slug = (file.slug as string[]).join("/");
      try {
        const assets = await getYearAssets(year);
        for (const asset of assets) {
          params.push({
            locale,
            year,
            slug,
            assetPath: [asset],
          });
        }
      } catch (_e) {
        // Year might not have assets, skip
      }
    }
  }

  return params;
}

export async function GET(
  _request: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      locale: string;
      year: string;
      slug: string;
      assetPath: string[];
    }>;
  },
) {
  const { year, assetPath } = await params;
  const assetFilename = assetPath.join("/");

  if (!isValidAssetPath(year, assetFilename)) {
    return NextResponse.json({ error: "Invalid asset path" }, { status: 400 });
  }

  const config = getDefaultConfig();
  const filePath = resolveAssetPath(year, "dummy", assetFilename, config);
  const assetsDir = path.join(config.contentDir, year, "assets");
  const normalizedFilePath = path.normalize(filePath);
  const normalizedAssetsDir = path.normalize(assetsDir);

  if (!normalizedFilePath.startsWith(normalizedAssetsDir)) {
    return NextResponse.json({ error: "Access denied" }, { status: 403 });
  }

  try {
    const stats = await fs.promises.stat(filePath);

    if (!stats.isFile()) {
      return NextResponse.json({ error: "Not a file" }, { status: 400 });
    }

    const fileBuffer = await fs.promises.readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();
    const contentType = getContentType(ext);

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "Content-Length": stats.size.toString(),
      },
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes("ENOENT")) {
      return NextResponse.json({ error: "Asset not found" }, { status: 404 });
    }

    console.error("Asset serving error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

function getContentType(ext: string): string {
  const mimeTypes: Record<string, string> = {
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".gif": "image/gif",
    ".webp": "image/webp",
    ".svg": "image/svg+xml",
    ".pdf": "application/pdf",
    ".mp4": "video/mp4",
    ".webm": "video/webm",
    ".mp3": "audio/mpeg",
    ".wav": "audio/wav",
    ".txt": "text/plain",
    ".json": "application/json",
    ".css": "text/css",
    ".js": "application/javascript",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".ttf": "font/ttf",
    ".otf": "font/otf",
  };

  return mimeTypes[ext] || "application/octet-stream";
}
