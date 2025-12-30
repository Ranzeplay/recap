export const locales = ["en-us", "zh-cn"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en-us";

export function normalizeLocale(value?: string | null): Locale {
  if (!value) {
    return defaultLocale;
  }
  const lowered = value.toLowerCase();
  return isLocale(lowered) ? lowered : defaultLocale;
}

export function isLocale(value?: string | null): value is Locale {
  if (!value) {
    return false;
  }
  return (locales as readonly string[]).includes(value.toLowerCase());
}

export const dayjsLocaleMap: Record<Locale, string> = {
  "en-us": "en",
  "zh-cn": "zh-cn",
};
