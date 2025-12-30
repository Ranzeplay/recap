/**
 * useAssetUrl - React Hook for Asset URL Generation
 *
 * Provides easy access to asset URLs within page components
 */

"use client";

import { useParams } from "next/navigation";
import { resolveLocaleParam } from "@/lib/i18n/routing";
import { getAssetUrl } from "@/utils/assetMapper";

/**
 * Hook to get asset URLs for the current page's year and slug
 *
 * Usage in page components:
 * ```tsx
 * export default function ArticlePage() {
 *   const getAssetUrl = useAssetUrl();
 *   return <img src={getAssetUrl("image.jpg")} alt="..." />;
 * }
 * ```
 */
export function useAssetUrl(): (filename: string) => string {
  const params = useParams();

  return (filename: string): string => {
    const year = params.year as string;
    const slug = params.slug as string[];
    const locale = resolveLocaleParam(
      params.locale as string | string[] | undefined,
    );

    if (!year || !slug) {
      console.warn("useAssetUrl: year or slug not available in params");
      return "";
    }

    return getAssetUrl(locale, year, slug, filename);
  };
}

/**
 * Alternative hook that returns the year and asset function separately
 *
 * Usage:
 * ```tsx
 * export default function ArticlePage() {
 *   const { year, getAssetUrl: getAsset } = useAssets();
 *   return <img src={getAsset("image.jpg")} alt="..." />;
 * }
 * ```
 */
export function useAssets(): {
  year: string | null;
  slug: string[] | null;
  getAssetUrl: (filename: string) => string;
} {
  const params = useParams();
  const year = (params.year as string) || null;
  const slug = (params.slug as string[]) || null;
  const locale = resolveLocaleParam(
    params.locale as string | string[] | undefined,
  );

  const getAssetUrlFn = (filename: string): string => {
    if (!year || !slug) {
      return "";
    }
    return getAssetUrl(locale, year, slug, filename);
  };

  return {
    year,
    slug,
    getAssetUrl: getAssetUrlFn,
  };
}
