import cp from "node:child_process";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  reactStrictMode: true,
  output: "export",
  images: {
    unoptimized: true,
  },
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
};

export default nextConfig;
