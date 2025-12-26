import fs from "node:fs";
import path from "node:path";
import { type NextRequest, NextResponse } from "next/server";
import {
  isValidAssetPath,
  resolveAssetPath,
  getDefaultConfig,
  getYearAssets,
} from "@/utils/assetMapper";
import { getAllMdxFiles } from "@/utils/filesystem";

// Required for static export
export const dynamic = "force-static";

/**
 * Generate all static parameters for asset routes
 * This is needed because we use "output: export" mode
 */
export async function generateStaticParams() {
  const mdxFiles = getAllMdxFiles();
  const params: Array<{
    year: string;
    slug: string;
    assetPath: string[];
  }> = [];

  // Generate params for each MDX file
  for (const file of mdxFiles) {
    const year = file.year as string;
    const slug = (file.slug as string[]).join("/");

    // Get all assets for this year
    try {
      const assets = await getYearAssets(year);
      // Create a param entry for each asset
      for (const asset of assets) {
        params.push({
          year,
          slug,
          assetPath: [asset],
        });
      }
    } catch (_e) {
      // Year might not have assets, skip
    }
  }

  return params;
}

/**
 * Dynamic route handler for serving year-shared assets
 *
 * Route: /[year]/assets/[slug]/assets/[...assetPath]
 *
 * This handler:
 * 1. Takes requests for /[year]/assets/[slug]/assets/[filename]
 * 2. Maps them to content/[year]/assets/[filename]
 * 3. All slugs in the same year share the same asset directory
 *
 * Example mappings:
 * /2024/assets/ep1/assets/image.jpg → content/2024/assets/image.jpg
 * /2024/assets/ep2/assets/image.jpg → content/2024/assets/image.jpg (same file)
 * /2023/assets/article/assets/photo.png → content/2023/assets/photo.png
 */

export async function GET(
  request: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      year: string;
      slug: string;
      assetPath: string[];
    }>;
  },
) {
  const { year, assetPath } = await params;

  // Join the asset path in case it has multiple segments
  const assetFilename = assetPath.join("/");

  // Validate the asset path to prevent directory traversal attacks
  if (!isValidAssetPath(year, assetFilename)) {
    return NextResponse.json(
      { error: "Invalid asset path" },
      { status: 400 },
    );
  }

  // Resolve the actual file path
  const config = getDefaultConfig();
  const filePath = resolveAssetPath(year, "dummy", assetFilename, config);

  // Security check: ensure the resolved path is within the assets directory
  const assetsDir = path.join(config.contentDir, year, "assets");
  const normalizedFilePath = path.normalize(filePath);
  const normalizedAssetsDir = path.normalize(assetsDir);

  if (!normalizedFilePath.startsWith(normalizedAssetsDir)) {
    return NextResponse.json(
      { error: "Access denied" },
      { status: 403 },
    );
  }

  try {
    // Check if file exists
    const stats = await fs.promises.stat(filePath);

    if (!stats.isFile()) {
      return NextResponse.json(
        { error: "Not a file" },
        { status: 400 },
      );
    }

    // Read the file
    const fileBuffer = await fs.promises.readFile(filePath);

    // Determine the content type based on file extension
    const ext = path.extname(filePath).toLowerCase();
    const contentType = getContentType(ext);

    // Return the file with appropriate headers
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "Content-Length": stats.size.toString(),
      },
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("ENOENT")
    ) {
      return NextResponse.json(
        { error: "Asset not found" },
        { status: 404 },
      );
    }

    console.error("Asset serving error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

/**
 * Get MIME type based on file extension
 */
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
