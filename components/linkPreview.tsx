import { getLinkFavicon, getLinkMetadata } from "@/utils/fetch-link-preview";
import { DeferredLinkPreview } from "./deferredLinkPreview";
import { LinkPreviewContent } from "./linkPreviewContent";

export default async function LinkPreview({
  href,
  label,
}: {
  href: string;
  label: string;
}) {
  const metadata = await getLinkMetadata(href);
  if (!metadata?.title && !metadata?.description)
    return <DeferredLinkPreview href={href} label={label} />;
  const favicon = await getLinkFavicon(metadata.pageUrl, metadata.favicon);
  return (
    <LinkPreviewContent
      href={href}
      label={label}
      metadata={metadata}
      favicon={favicon}
    />
  );
}
