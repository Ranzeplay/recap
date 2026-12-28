import type { ComponentProps } from "react";
import { getLinkFavicon, getLinkMetadata } from "@/utils/fetch-link-preview";
import { DeferredInlineLink } from "./deferredLinkPreview";
import { InlineLinkContent } from "./linkPreviewContent";

export default async function InlineLink({
  href,
  children,
  ...props
}: ComponentProps<"a">) {
  if (!href || !/^https?:\/\//i.test(href))
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  const metadata = await getLinkMetadata(href);
  if (!metadata?.title)
    return (
      <DeferredInlineLink href={href} {...props}>
        {children}
      </DeferredInlineLink>
    );
  const favicon = await getLinkFavicon(metadata.pageUrl, metadata.favicon);
  return (
    <InlineLinkContent
      href={href}
      {...props}
      metadata={metadata}
      favicon={favicon}
    >
      {children}
    </InlineLinkContent>
  );
}
