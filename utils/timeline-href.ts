import type { Locale } from "../lib/i18n/config.ts";
import { buildLocalePath } from "../lib/i18n/routing.ts";

/** A bare or missing fragment points to the beginning of the article. */
export function timelineEventHref(
  locale: Locale,
  year: number,
  slug: string,
  fragment: string,
): string {
  const anchor = fragment.startsWith("#") ? fragment.slice(1) : fragment;
  return `${buildLocalePath(locale, year, slug)}#${anchor || "top"}`;
}
