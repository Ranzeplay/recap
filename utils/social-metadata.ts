import type { Metadata } from "next";

const imageSize = { width: 1200, height: 630 };

export function getSocialImagePath(
  locale: string,
  ...segments: string[]
): string {
  const imageName = segments.map(encodeURIComponent).join("/");
  return `/og/${locale}/${imageName}.png`;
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
      images: [{ url: imagePath, ...imageSize, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imagePath],
    },
  };
}
