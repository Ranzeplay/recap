import path from "node:path";
import type { MediaFile, MediaNode } from "./media-types.ts";

/** Map article links and original images to the assets exported at /assets/[year]/. */
export default function rehypeAssetLinks() {
  return (tree: MediaNode, file: MediaFile) => {
    const relative = path.relative(
      path.join(process.cwd(), "content"),
      file.path,
    );
    const [year] = relative.split(path.sep);
    if (!/^\d{4}$/.test(year)) return;

    function visit(node: MediaNode) {
      if (
        node.type === "element" &&
        (node.tagName === "a" || node.tagName === "img")
      ) {
        const property = node.tagName === "img" ? "src" : "href";
        const href = node.properties?.[property];
        const asset =
          typeof href === "string" &&
          href.match(/^(?:\.\/)?assets\/([^?#]+)([?#].*)?$/);
        if (asset && node.properties) {
          node.properties[property] =
            `/assets/${year}/${asset[1]}${asset[2] ?? ""}`;
        }
        if (
          node.tagName === "a" &&
          node.properties &&
          typeof node.properties.href === "string" &&
          /^\/assets\/\d{4}\//.test(node.properties.href)
        ) {
          node.properties.target = "_blank";
          const rel = node.properties.rel;
          node.properties.rel = [
            ...new Set([
              ...(Array.isArray(rel)
                ? rel
                : typeof rel === "string"
                  ? rel.split(/\s+/)
                  : []),
              "noopener",
              "noreferrer",
            ]),
          ];
        }
      }
      for (const child of node.children ?? []) visit(child);
    }
    visit(tree);
  };
}
