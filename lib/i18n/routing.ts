import { defaultLocale, isLocale, type Locale } from "./config.ts";

type PathSegment = string | number | string[] | undefined | null;

function flattenSegment(segment: PathSegment): string[] {
  if (segment == null) {
    return [];
  }
  if (Array.isArray(segment)) {
    return segment.flatMap((value) => value.split("/").filter(Boolean));
  }
  return segment
    .toString()
    .split("/")
    .map((value) => value.trim())
    .filter(Boolean);
}

export function resolveLocaleParam(value?: string | string[]): Locale {
  if (Array.isArray(value)) {
    return resolveLocaleParam(value[0]);
  }
  const normalized = value?.toLowerCase();
  return normalized && isLocale(normalized) ? normalized : defaultLocale;
}

export function buildLocalePath(
  locale: Locale,
  ...segments: PathSegment[]
): string {
  const flattened = segments.flatMap((segment) => flattenSegment(segment));
  return `/${[locale, ...flattened].join("/")}`.replace(/\/+/g, "/");
}
