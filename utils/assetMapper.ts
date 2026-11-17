import fs from "node:fs";
import path from "node:path";
import { defaultLocale, type Locale } from "@/lib/i18n/config";
import { buildLocalePath } from "@/lib/i18n/routing";

/**
 * Asset Mapper Configuration
 *
 * Maps content/[year]/assets/* to route /assets/[year]/[...assetPath]
 * All articles in the same year share the same asset directory.
 *
 * Supports both:
 * 1. Absolute URLs: /assets/[year]/[filename]
 * 2. Relative URLs: ./assets/[filename] (for MDX files)
 */

export interface AssetMapperConfig {
  contentDir: string;
  publicAssetsDir: string;
}

export interface AssetInfo {
  year: string;
  assetPath: string;
  publicUrl: string;
}

/**
 * Gets the default configuration for the asset mapper
 */
export function getDefaultConfig(): AssetMapperConfig {
  return {
    contentDir: path.join(process.cwd(), "content"),
    publicAssetsDir: path.join(process.cwd(), "public"),
  };
}

/**
 * Gets the relative asset path for use in MDX files.
 *
 * This generates a relative path that can be used directly in MDX files.
 * Since content files are at content/[year]/[...slug].mdx and assets are
 * at content/[year]/assets/, the relative path is ./assets/[filename]
 *
 * Example usage in MDX:
 * - In content/2023/index.mdx: ![](./assets/image.jpg)
 * - In content/2024/ep1.mdx: ![](./assets/image.jpg)
 * - In content/2024/episode/1/index.mdx: ![](./assets/image.jpg)
 *
 * Benefits of relative paths in MDX:
 * - Works without client-side routing
 * - Can be processed at build time by MDX
 * - No need for special hooks or components
 * - Simpler and more intuitive
 *
 * @param filename - The asset filename (e.g., "image.jpg")
 * @returns The relative path string (e.g., "./assets/image.jpg")
 */
export function getRelativeAssetPath(filename: string): string {
  return `./assets/${filename}`;
}

/**
 * Resolves an asset path for a given year.
 *
 * The asset mapper works by:
 * 1. All articles in the same year share the assets from content/[year]/assets/
 * 2. These assets are mapped to the route: /assets/[year]/[...assetPath]
 * 3. This allows all slugs in a year to reference the same assets
 *
 * Example:
 * - Content: content/2024/ep1.mdx and content/2024/ep2.mdx
 * - Both can reference assets from: /assets/2024/image.jpg
 * - These resolve to the same physical directory: content/2024/assets/image.jpg
 *
 * @param locale - The locale of the article (e.g., "en-us")
 * @param year - The year of the article (e.g., "2024")
 * @param slug - The article slug (ignored but kept for backward compatibility)
 * @param assetFilename - The asset filename (e.g., "image.jpg")
 * @returns The public URL for the asset
 */
export function getAssetUrl(
  locale: Locale,
  year: string,
  _slug: string | string[],
  assetFilename: string,
): string {
  return buildLocalePath(locale, "assets", year, assetFilename);
}

/**
 * Resolves the physical file path for an asset based on the route parameters.
 *
 * This function is used on the server-side to map the route back to the actual
 * asset file in the content directory.
 *
 * @param year - The year from the route
 * @param slug - The slug from the route (can be nested)
 * @param assetFilename - The asset filename from the route
 * @param config - The asset mapper configuration
 * @returns The absolute file path to the asset
 */
export function resolveAssetPath(
  year: string,
  _slug: string | string[],
  assetFilename: string,
  config: AssetMapperConfig = getDefaultConfig(),
): string {
  // All assets for a year are in content/[year]/assets/ directory
  // The slug is ignored for file resolution - all slugs share the same assets
  return path.join(config.contentDir, year, "assets", assetFilename);
}

/**
 * Gets all available assets for a given year.
 *
 * @param year - The year to get assets for
 * @param config - The asset mapper configuration
 * @returns An array of asset filenames available for the year
 */
export async function getYearAssets(
  year: string,
  config: AssetMapperConfig = getDefaultConfig(),
): Promise<string[]> {
  const assetsDir = path.join(config.contentDir, year, "assets");

  try {
    const files = await fs.promises.readdir(assetsDir, { withFileTypes: true });
    return files
      .filter((file) => file.isFile() && isValidAssetPath(year, file.name))
      .map((file) => file.name)
      .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  } catch {
    // Return empty array if assets directory doesn't exist
    return [];
  }
}

/**
 * Checks if an asset exists for a given year.
 *
 * @param year - The year to check
 * @param assetFilename - The asset filename
 * @param config - The asset mapper configuration
 * @returns True if the asset exists, false otherwise
 */
export async function assetExists(
  year: string,
  assetFilename: string,
  config: AssetMapperConfig = getDefaultConfig(),
): Promise<boolean> {
  const assetPath = resolveAssetPath(year, "dummy", assetFilename, config);
  try {
    await fs.promises.stat(assetPath);
    return true;
  } catch {
    return false;
  }
}

/**
 * Gets asset statistics (file size, modification time, etc.)
 *
 * @param year - The year to check
 * @param assetFilename - The asset filename
 * @param config - The asset mapper configuration
 * @returns File statistics object or null if file doesn't exist
 */
export async function getAssetStats(
  year: string,
  assetFilename: string,
  config: AssetMapperConfig = getDefaultConfig(),
): Promise<fs.Stats | null> {
  const assetPath = resolveAssetPath(year, "dummy", assetFilename, config);
  try {
    return await fs.promises.stat(assetPath);
  } catch {
    return null;
  }
}

/**
 * Validates an asset path to prevent directory traversal attacks.
 *
 * @param year - The year to validate
 * @param assetFilename - The asset filename to validate
 * @returns True if the path is valid, false if it contains suspicious patterns
 */
export function isValidAssetPath(year: string, assetFilename: string): boolean {
  // Reject paths that attempt directory traversal
  if (assetFilename.includes("..") || assetFilename.includes("/")) {
    return false;
  }

  // Reject paths that start with dots
  if (assetFilename.startsWith(".")) {
    return false;
  }

  // Reject paths with invalid characters
  if (!/^[\w.-]+$/.test(assetFilename)) {
    return false;
  }

  // Reject year paths that attempt directory traversal
  if (year.includes("..") || year.includes("/")) {
    return false;
  }

  // Reject year paths that start with dots
  if (year.startsWith(".")) {
    return false;
  }

  return true;
}

/**
 * Gets information about all assets available for articles in a year.
 *
 * @param year - The year to get asset information for
 * @param config - The asset mapper configuration
 * @returns An array of asset information objects
 */
export async function getYearAssetInfo(
  year: string,
  config: AssetMapperConfig = getDefaultConfig(),
  locale: Locale = defaultLocale,
): Promise<AssetInfo[]> {
  const assets = await getYearAssets(year, config);
  const assetInfos: AssetInfo[] = [];

  for (const asset of assets) {
    // Use a generic slug since all slugs share the same assets
    // You can use any slug; it doesn't matter for resolving the asset
    const publicUrl = getAssetUrl(locale, year, "assets", asset);
    const assetPath = resolveAssetPath(year, "assets", asset, config);

    assetInfos.push({
      year,
      assetPath,
      publicUrl,
    });
  }

  return assetInfos;
}

/**
 * Validates that a year has assets.
 *
 * @param year - The year to validate
 * @param config - The asset mapper configuration
 * @returns True if the year has at least one asset, false otherwise
 */
export async function yearHasAssets(
  year: string,
  config: AssetMapperConfig = getDefaultConfig(),
): Promise<boolean> {
  const assets = await getYearAssets(year, config);
  return assets.length > 0;
}
