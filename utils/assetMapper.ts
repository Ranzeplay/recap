import fs from "node:fs";
import path from "node:path";
import { defaultLocale, type Locale } from "@/lib/i18n/config";
import { buildLocalePath } from "@/lib/i18n/routing";

export interface AssetMapperConfig {
  contentDir: string;
  publicAssetsDir: string;
}

export interface AssetInfo {
  year: string;
  assetPath: string;
  publicUrl: string;
}

export function getDefaultConfig(): AssetMapperConfig {
  return {
    contentDir: path.join(process.cwd(), "content"),
    publicAssetsDir: path.join(process.cwd(), "public"),
  };
}

export function getRelativeAssetPath(filename: string): string {
  return `./assets/${filename}`;
}

// Slugs share a single assets directory within each year.
export function getAssetUrl(
  locale: Locale,
  year: string,
  _slug: string | string[],
  assetFilename: string,
): string {
  return buildLocalePath(locale, "assets", year, assetFilename);
}

export function resolveAssetPath(
  year: string,
  _slug: string | string[],
  assetFilename: string,
  config: AssetMapperConfig = getDefaultConfig(),
): string {
  return path.join(config.contentDir, year, "assets", assetFilename);
}

export async function getYearAssets(
  year: string,
  config: AssetMapperConfig = getDefaultConfig(),
): Promise<string[]> {
  try {
    const files = await fs.promises.readdir(
      path.join(config.contentDir, year, "assets"),
      {
        withFileTypes: true,
      },
    );
    return files
      .filter((file) => file.isFile() && isValidAssetPath(year, file.name))
      .map((file) => file.name)
      .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
  } catch {
    return [];
  }
}

export async function getAssetStats(
  year: string,
  assetFilename: string,
  config: AssetMapperConfig = getDefaultConfig(),
): Promise<fs.Stats | null> {
  try {
    return await fs.promises.stat(
      resolveAssetPath(year, "dummy", assetFilename, config),
    );
  } catch {
    return null;
  }
}

export async function assetExists(
  year: string,
  assetFilename: string,
  config: AssetMapperConfig = getDefaultConfig(),
): Promise<boolean> {
  return (await getAssetStats(year, assetFilename, config)) !== null;
}

export function isValidAssetPath(year: string, assetFilename: string): boolean {
  return (
    !year.includes("..") &&
    !year.includes("/") &&
    !year.startsWith(".") &&
    !assetFilename.includes("..") &&
    !assetFilename.startsWith(".") &&
    /^[\w.-]+$/.test(assetFilename)
  );
}

export async function getYearAssetInfo(
  year: string,
  config: AssetMapperConfig = getDefaultConfig(),
  locale: Locale = defaultLocale,
): Promise<AssetInfo[]> {
  return (await getYearAssets(year, config)).map((asset) => ({
    year,
    assetPath: resolveAssetPath(year, "assets", asset, config),
    publicUrl: getAssetUrl(locale, year, "assets", asset),
  }));
}

export async function yearHasAssets(
  year: string,
  config: AssetMapperConfig = getDefaultConfig(),
): Promise<boolean> {
  return (await getYearAssets(year, config)).length > 0;
}
