import { getLinkFavicon, getLinkMetadata } from "./fetch-link-preview.ts";
import type { LinkMetadata } from "./link-preview.ts";

export interface BrowserLinkPreview {
  metadata: LinkMetadata;
  favicon: string | null;
}

const previews = new Map<string, Promise<BrowserLinkPreview | null>>();

/** Share browser retries between inline and block links, including Strict Mode effects. */
export function getBrowserLinkPreview(
  href: string,
): Promise<BrowserLinkPreview | null> {
  const existing = previews.get(href);
  if (existing) return existing;
  const request = (async () => {
    const url = new URL(href);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    // Failed build-time lookups must get a fresh attempt in the browser.
    const metadata = await getLinkMetadata(href, "no-store");
    if (!metadata?.title && !metadata?.description) return null;
    const favicon = await getLinkFavicon(
      metadata.pageUrl,
      metadata.favicon,
      "no-store",
    );
    return { metadata, favicon };
  })().catch(() => null);
  previews.set(href, request);
  void request.then((preview) => {
    if (!preview) previews.delete(href);
  });
  return request;
}
