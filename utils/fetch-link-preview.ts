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
  let head = "";
  const decoder = new TextDecoder();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) return null;
      chunks.push(value);
      if (stopAtHead) {
        head += decoder.decode(value, { stream: true });
        if (/<\/head\s*>/i.test(head)) break;
      }
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return bytes;
  } finally {
    await reader.cancel();
  }
}

export const getLinkMetadata = cache(
  async (href: string, cacheMode: RequestCache = "force-cache") => {
    try {
      const response = await fetch(href, {
        cache: cacheMode,
        credentials: "omit",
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
  },
);

export const getLinkFavicon = cache(
  async (
    pageUrl: string,
    icon?: string,
    cacheMode: RequestCache = "force-cache",
  ) => {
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
            cache: cacheMode,
            credentials: "omit",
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
            return `data:${type};base64,${btoa(Array.from(data, (byte) => String.fromCharCode(byte)).join(""))}`;
        } catch {
          // Try the site's conventional favicon when its advertised icon fails.
        }
      }
      return null;
    } catch {
      return null;
    }
  },
);
