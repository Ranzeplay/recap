import cp from "node:child_process";
import createMDX from "@next/mdx";
import rehypeShiki from "@shikijs/rehype";
import withToc from "@stefanprobst/rehype-extract-toc";
import withTocExport from "@stefanprobst/rehype-extract-toc/mdx";
import type { NextConfig } from "next";
import rehypeKatex from "rehype-katex";
import withSlugs from "rehype-slug";
import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import remarkMdxFrontmatter from "remark-mdx-frontmatter";

const nextConfig: NextConfig = {
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  env: {
    NEXT_PUBLIC_COMMIT_HASH: cp
      .execSync("git rev-parse --short HEAD")
      .toString()
      .trim(),
    NEXT_PUBLIC_BUILD_TIME: new Date().toUTCString(),
    NEXT_PUBLIC_COPYRIGHT_YEAR: new Date().getFullYear().toString(),
    NEXT_PUBLIC_NODE_ENV: process.env.NODE_ENV || "development",
  },
  redirects: async () => [
    {
      source: "/:year",
      destination: "/:year/index",
      permanent: false,
    },
  ],
  serverExternalPackages: ["@shikijs/core", "@shikijs/rehype", "shiki" ],
  output: 'export',
};

const withMDX = createMDX({
  options: {
    remarkPlugins: [
      remarkGfm,
      remarkFrontmatter,
      remarkMdxFrontmatter,
    ],
    rehypePlugins: [
      [
        rehypeShiki,
        {
          themes: {
            light: "vitesse-light",
            dark: "vitesse-dark",
          },
        },
      ],
      withSlugs,
      [rehypeKatex, { strict: true, throwOnError: true }],
      withToc,
      withTocExport,
    ],
  },
  extension: /\.(md|mdx)$/,
});

// Merge MDX config with Next.js config
export default withMDX(nextConfig);
