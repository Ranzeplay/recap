import path from "node:path";
import sharp, { type Metadata } from "sharp";
import type { MediaFile, MediaNode } from "./media-types";
import { imageSizes, inspectResponsiveImage } from "./responsive-images.ts";

/** Add intrinsic dimensions to local Markdown images before HTML is generated. */
export default function rehypeImageDimensions() {
  return async function transform(tree: MediaNode, file: MediaFile) {
    const images: MediaNode[] = [];
    function visit(node: MediaNode) {
      if (node.type === "element" && node.tagName === "img") images.push(node);
      for (const child of node.children ?? []) visit(child);
    }
    visit(tree);
    // The leading article image may be the LCP; discover it without waiting for layout.
    if (images[0]) {
      images[0].properties ??= {};
      images[0].properties.loading ??= "eager";
      images[0].properties.fetchPriority ??= "high";
    }

    const root = process.cwd();
    const metadata = new Map<string, Promise<Metadata>>();
    await Promise.all(
      images.map(async (node) => {
        node.properties ??= {};
        const src = node.properties.src;
        // Remote images need dimensions supplied by the author; never fetch at build time.
        if (typeof src !== "string" || /^(?:[a-z][\w+.-]*:|\/\/)/i.test(src))
          return;
        const pathname = decodeURIComponent(src.split(/[?#]/)[0]);
        const assetPath = pathname.match(/^\/assets\/(\d{4})\/(.+)$/);
        const filename = assetPath
          ? path.resolve(root, "content", assetPath[1], "assets", assetPath[2])
          : pathname.startsWith("/")
            ? path.resolve(root, "public", `.${pathname}`)
            : path.resolve(path.dirname(String(file.path)), pathname);
        // Only inspect files inside this project.
        if (!filename.startsWith(`${root}${path.sep}`)) {
          file.fail?.(`Image path is outside the project: ${src}`, node);
          return;
        }
        try {
          const pending = metadata.get(filename) ?? sharp(filename).metadata();
          metadata.set(filename, pending);
          const info = await pending;
          // Generated variants have EXIF orientation baked into their pixels.
          const { width, height } = info.autoOrient;
          if (!width || !height)
            throw new Error("Image dimensions are unavailable");
          node.properties.width ??= width;
          node.properties.height ??= height;
          const responsive = await inspectResponsiveImage(filename);
          if (responsive?.previewUrl) {
            node.properties["data-preview-src"] = responsive.previewUrl;
          }
          if (responsive && !node.properties.srcSet) {
            node.properties.srcSet = responsive.variants
              .map(({ url, width }) => `${url} ${width}w`)
              .join(", ");
            node.properties.sizes ??= imageSizes;
          }
        } catch (error) {
          file.message?.(
            `Cannot determine image dimensions for ${src}: ${error instanceof Error ? error.message : String(error)}`,
            node,
          );
        }
      }),
    );
  };
}
