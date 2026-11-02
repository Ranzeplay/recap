import path from "node:path";
import sharp, { type Metadata } from "sharp";
import type { MediaFile, MediaNode } from "./media-types";

/** Add intrinsic dimensions to local Markdown images before HTML is generated. */
export default function rehypeImageDimensions() {
  return async function transform(tree: MediaNode, file: MediaFile) {
    const images: MediaNode[] = [];
    function visit(node: MediaNode) {
      if (node.type === "element" && node.tagName === "img") images.push(node);
      for (const child of node.children ?? []) visit(child);
    }
    visit(tree);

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
        }
        try {
          const pending = metadata.get(filename) ?? sharp(filename).metadata();
          metadata.set(filename, pending);
          const info = await pending;
          // Browsers honor EXIF orientation, so reserve the oriented dimensions.
          const { width, height } = info.autoOrient;
          if (!width || !height)
            throw new Error("Image dimensions are unavailable");
          node.properties.width ??= width;
          node.properties.height ??= height;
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
