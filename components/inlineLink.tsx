import type { ComponentProps } from "react";
import { getLinkFavicon, getLinkMetadata } from "@/utils/fetch-link-preview";
import Tooltip from "./tooltip";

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
      <a href={href} {...props}>
        {children}
      </a>
    );
  const favicon = await getLinkFavicon(metadata.pageUrl, metadata.favicon);
  return (
    <Tooltip
      link={{ ...props, href }}
      content={
        <span className="flex h-4 min-w-0 w-fit items-center gap-1 leading-4">
          {favicon && (
            // biome-ignore lint/performance/noImgElement: This is a cached, embedded favicon.
            <img
              src={favicon}
              alt=""
              width={16}
              height={16}
              className="my-0 size-4 shrink-0 rounded-sm"
            />
          )}
          <span className="min-w-0 truncate">{metadata.title}</span>
        </span>
      }
    >
      {children}
    </Tooltip>
  );
}
