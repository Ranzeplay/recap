import { cache } from "react";
import { parseLinkMetadata } from "./link-preview.ts";

async function readLimited(
  response: Response,
  limit: number,
  stopAtHead = false,
): Promise<Uint8Array | null> {
  const reader = response.body?.getReader();
  if (!reader) return null;
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) return null;
      chunks.push(value);
      if (
        stopAtHead &&
        /<\/head\s*>/i.test(Buffer.concat(chunks).toString("utf8"))
      )
        break;
    }
    return Buffer.concat(chunks);
  } finally {
    await reader.cancel();
  }
}

export const getLinkMetadata = cache(async (href: string) => {
  try {
    const response = await fetch(href, {
      cache: "force-cache",
      signal: AbortSignal.timeout(5000),
      headers: { Accept: "text/html" },
    });
    if (
      !response.ok ||
      !response.headers.get("content-type")?.includes("text/html")
    )
      return null;
    const body = await readLimited(response, 512 * 1024, true);
    if (!body) return null;
    const metadata = parseLinkMetadata(new TextDecoder().decode(body));
    return { ...metadata, pageUrl: response.url || href };
  } catch {
    return null;
  }
});

export const getLinkFavicon = cache(async (pageUrl: string, icon?: string) => {
  try {
    const urls = [
      ...new Set([
        new URL(icon || "/favicon.ico", pageUrl).href,
        new URL("/favicon.ico", pageUrl).href,
      ]),
    ];
    for (const href of urls) {
      try {
        const url = new URL(href);
        if (url.protocol !== "http:" && url.protocol !== "https:") continue;
        const response = await fetch(url, {
          cache: "force-cache",
          signal: AbortSignal.timeout(5000),
        });
        if (!response.ok) continue;
        const type = response.headers
          .get("content-type")
          ?.split(";")[0]
          .trim()
          .toLowerCase();
        if (
          !type ||
          ![
            "image/png",
            "image/jpeg",
            "image/gif",
            "image/webp",
            "image/x-icon",
            "image/vnd.microsoft.icon",
            "image/svg+xml",
          ].includes(type)
        )
          continue;
        const data = await readLimited(response, 128 * 1024);
        if (data)
          return `data:${type};base64,${Buffer.from(data).toString("base64")}`;
      } catch {
        // Try the site's conventional favicon when its advertised icon fails.
      }
    }
    return null;
  } catch {
    return null;
  }
});
