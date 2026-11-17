import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL as string;

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      {
        userAgent: [
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "ClaudeBot",
          "Claude-SearchBot",
          "anthropic-ai",
          "Google-Extended",
          "Bytespider",
          "CCBot",
          "meta-externalagent",
          "FacebookBot",
          "Amazonbot",
          "Applebot-Extended",
          "PerplexityBot",
          "YouBot",
          "Diffbot",
          "ImagesiftBot",
          "omgili",
          "omgilibot",
        ],
        disallow: "/",
      },
    ],
    sitemap: new URL(
      "sitemap.xml",
      `${siteUrl.replace(/\/$/, "")}/`,
    ).toString(),
  };
}
