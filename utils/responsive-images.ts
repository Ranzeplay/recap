import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

export const imageSizes =
  "(min-width: 1536px) 896px, (min-width: 1280px) 848px, (min-width: 1024px) 592px, (min-width: 768px) 672px, (min-width: 640px) 592px, calc(100vw - 32px)";

export function responsiveWidths(width: number) {
  return [
    ...new Set(
      [384, 640, 848, 896, 1280, 1920].map((size) => Math.min(size, width)),
    ),
  ];
}

const images = new Map<string, ReturnType<typeof inspectImage>>();

async function inspectImage(filename: string) {
  if (!/\.(?:jpe?g|png|webp|avif)$/i.test(filename)) return null;
  const buffer = await fs.readFile(filename);
  const info = await sharp(buffer).metadata();
  if ((info.pages ?? 1) > 1 || !info.autoOrient.width) return null;
  const lossless = /\.png$/i.test(filename);
  const hash = createHash("sha256")
    .update(lossless ? "webp-lossless-v1" : "webp-quality82-v1")
    .update(buffer)
    .digest("hex")
    .slice(0, 24);
  return {
    lossless,
    previewUrl:
      info.orientation && info.orientation !== 1
        ? `/_responsive/${hash}-oriented-lossless-v1.webp`
        : undefined,
    variants: responsiveWidths(info.autoOrient.width).map((width) => ({
      width,
      url: `/_responsive/${hash}-${width}.webp`,
    })),
  };
}

export function inspectResponsiveImage(filename: string) {
  const pending = images.get(filename) ?? inspectImage(filename);
  images.set(filename, pending);
  return pending;
}

export async function generateResponsiveImage(
  filename: string,
  publicDir: string,
) {
  const image = await inspectResponsiveImage(filename);
  if (!image) return 0;
  for (const variant of image.variants) {
    const target = path.join(publicDir, variant.url);
    try {
      await fs.access(target);
    } catch {
      await fs.mkdir(path.dirname(target), { recursive: true });
      await sharp(filename)
        .autoOrient()
        .resize({ width: variant.width, withoutEnlargement: true })
        .webp({ quality: 82, lossless: image.lossless })
        .toFile(target);
    }
  }
  if (image.previewUrl) {
    const target = path.join(publicDir, image.previewUrl);
    try {
      await fs.access(target);
    } catch {
      await fs.mkdir(path.dirname(target), { recursive: true });
      // Bake rotation and mirroring into pixels without reducing preview quality.
      await sharp(filename)
        .autoOrient()
        .webp({ lossless: true })
        .toFile(target);
    }
  }
  return image.variants.length;
}
