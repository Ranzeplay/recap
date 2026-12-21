import { createHash, randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import sharp, { type WebpOptions } from "sharp";

const RESPONSIVE_WIDTHS = [384, 640, 848, 896, 1280, 1920];
const WEBP_QUALITY = 82;
const SUPPORTED_IMAGE = /\.(?:jpe?g|png|webp|avif)$/i;

export function isSupportedImage(filename: string): boolean {
  return SUPPORTED_IMAGE.test(filename);
}

export interface ResponsiveImage {
  lossless: boolean;
  previewUrl?: string;
  variants: { width: number; url: string }[];
}

export interface InspectedImage {
  width: number;
  height: number;
  responsive: ResponsiveImage | null;
}

interface ImageOutput {
  url: string;
  width?: number;
  encoding: WebpOptions;
}

export const imageSizes =
  "(min-width: 1536px) 896px, (min-width: 1280px) 848px, (min-width: 1024px) 592px, (min-width: 768px) 672px, (min-width: 640px) 592px, calc(100vw - 32px)";

export function responsiveWidths(width: number) {
  return [...new Set(RESPONSIVE_WIDTHS.map((size) => Math.min(size, width)))];
}

export async function inspectLocalImage(
  filename: string,
): Promise<InspectedImage> {
  const buffer = await fs.readFile(filename);
  const info = await sharp(buffer).metadata();
  const { width, height } = info.autoOrient;
  if (!width || !height) throw new Error("Image dimensions are unavailable");
  if (!SUPPORTED_IMAGE.test(filename) || (info.pages ?? 1) > 1)
    return { width, height, responsive: null };
  const lossless = /\.png$/i.test(filename);
  const hash = createHash("sha256")
    .update(lossless ? "webp-lossless-v1" : `webp-quality${WEBP_QUALITY}-v1`)
    .update(buffer)
    .digest("hex")
    .slice(0, 24);
  return {
    width,
    height,
    responsive: {
      lossless,
      previewUrl:
        info.orientation && info.orientation !== 1
          ? `/_responsive/${hash}-oriented-lossless-v1.webp`
          : undefined,
      variants: responsiveWidths(width).map((width) => ({
        width,
        url: `/_responsive/${hash}-${width}.webp`,
      })),
    },
  };
}

async function outputExists(filename: string) {
  try {
    await fs.access(filename);
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return false;
    throw error;
  }
}

async function generateOutput(
  filename: string,
  publicDir: string,
  output: ImageOutput,
) {
  const target = path.join(publicDir, output.url);
  if (await outputExists(target)) return;
  await fs.mkdir(path.dirname(target), { recursive: true });
  const temporary = `${target}.${randomUUID()}.tmp`;
  try {
    let pipeline = sharp(filename).autoOrient();
    if (output.width !== undefined)
      pipeline = pipeline.resize({
        width: output.width,
        withoutEnlargement: true,
      });
    // Publish only complete images; failed or interrupted encodes are never cached.
    await pipeline.webp(output.encoding).toFile(temporary);
    await fs.rename(temporary, target);
  } finally {
    await fs.rm(temporary, { force: true });
  }
}

export async function generateResponsiveImage(
  filename: string,
  publicDir: string,
): Promise<ResponsiveImage | null> {
  if (!isSupportedImage(filename)) return null;
  const { responsive: image } = await inspectLocalImage(filename);
  if (!image) return null;
  const outputs: ImageOutput[] = image.variants.map(({ url, width }) => ({
    url,
    width,
    encoding: { quality: WEBP_QUALITY, lossless: image.lossless },
  }));
  if (image.previewUrl) {
    outputs.push({ url: image.previewUrl, encoding: { lossless: true } });
  }
  // The batch processes several images concurrently. Keep each image's encodes
  // sequential so variant count does not multiply peak memory usage.
  for (const output of outputs)
    await generateOutput(filename, publicDir, output);
  return image;
}
