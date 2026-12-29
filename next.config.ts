import cp from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentUpgrade: "security",
  },
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  env: {
    NEXT_PUBLIC_SITE_URL: "https://recap.ranzeplay.space",
    NEXT_PUBLIC_COMMIT_HASH: cp
      .execSync("git rev-parse --short HEAD")
      .toString()
      .trim(),
    NEXT_PUBLIC_BUILD_TIME: new Date().toUTCString(),
    NEXT_PUBLIC_COPYRIGHT_YEAR: new Date().getFullYear().toString(),
    NEXT_PUBLIC_NODE_ENV: process.env.NODE_ENV || "development",
    NEXT_PUBLIC_EMAIL_ADDRESS: "ranzeplay@outlook.com",
    NEXT_PUBLIC_MAIN_SITE:
      process.env.NEXT_PUBLIC_MAIN_SITE ?? "https://ranzeplay.space",
  },
  output: "export",
  trailingSlash: true,
  staticPageGenerationTimeout: 120,
};

// Turbopack does not track file reads inside MDX plugins as dependencies.
const imageTransformCacheKey = createHash("sha256");
function readCacheInput(filename: string): Buffer {
  try {
    return readFileSync(path.resolve(filename));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT")
      return Buffer.from(`missing:${filename}`);
    throw error;
  }
}

for (const filename of [
  "utils/rehype-asset-links.ts",
  "utils/rehype-image-dimensions.ts",
  "utils/responsive-images.ts",
  "utils/remark-virtual-anchor.ts",
  "utils/rehype-virtual-anchor.ts",
  "utils/rehype-exclude-virtual-anchors-from-toc.ts",
  "utils/rehype-restore-virtual-anchors-after-toc.ts",
  "public/_responsive/manifest.json",
]) {
  imageTransformCacheKey.update(readCacheInput(filename));
}

const withMDX = createMDX({
  options: {
    remarkPlugins: [
      path.resolve("utils/remark-virtual-anchor.ts"),
      path.resolve("utils/remark-link-preview.ts"),
      "remark-gfm",
      "remark-frontmatter",
      "remark-mdx-frontmatter",
    ],
    rehypePlugins: [
      path.resolve("utils/rehype-asset-links.ts"),
      [
        path.resolve("utils/rehype-image-dimensions.ts"),
        { cacheKey: imageTransformCacheKey.digest("hex") },
      ],
      path.resolve("utils/rehype-virtual-anchor.ts"),
      [
        "@shikijs/rehype",
        {
          themes: {
            light: "vitesse-light",
            dark: "vitesse-dark",
          },
          colorReplacements: {
            "vitesse-dark": {
              "#121212": "#302b23",
              "#dbd7caee": "#ecddca",
              "#666666": "#a7957d",
              "#758575dd": "#c6b59f",
            },
          },
        },
      ],
      "rehype-slug",
      ["rehype-external-links", { target: "_blank", rel: ["noopener"] }],
      ["rehype-katex", { strict: true, throwOnError: true }],
      path.resolve("utils/rehype-exclude-virtual-anchors-from-toc.ts"),
      "@stefanprobst/rehype-extract-toc",
      path.resolve("utils/rehype-restore-virtual-anchors-after-toc.ts"),
      "@stefanprobst/rehype-extract-toc/mdx",
    ],
  },
  extension: /\.(md|mdx)$/,
});

// Merge MDX config with Next.js config
export default withMDX(nextConfig);
