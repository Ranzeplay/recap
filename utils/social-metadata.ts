import type { Metadata } from "next";

export function getSocialImagePath(locale: string, ...segments: string[]) {
  return `/social/${locale}/${segments.map(encodeURIComponent).join("/")}.png`;
}

export function socialMetadata(
  imagePath: string,
  title: string,
  description: string,
): Pick<Metadata, "openGraph" | "twitter"> {
  return {
    openGraph: {
      type: "website",
      title,
      description,
      images: [{ url: imagePath, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imagePath],
    },
  };
}
