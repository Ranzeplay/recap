import { ArrowUpRight, Link as LinkIcon } from "lucide-react";
import { getLinkFavicon, getLinkMetadata } from "@/utils/fetch-link-preview";

export default async function LinkPreview({
  href,
  label,
}: {
  href: string;
  label: string;
}) {
  const metadata = await getLinkMetadata(href);
  if (!metadata?.title && !metadata?.description) {
    return (
      <p>
        <a href={href} target="_blank" rel="noopener noreferrer">
          {label.trim() || href}
        </a>
      </p>
    );
  }
  const favicon = await getLinkFavicon(metadata.pageUrl, metadata.favicon);
  const hostname = new URL(href).hostname;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="not-prose group my-6 flex items-start gap-4 rounded-xl border border-neutral-200 bg-neutral-50/70 p-4 text-neutral-900 no-underline transition-colors hover:border-neutral-400 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 sm:p-5 dark:border-neutral-800 dark:bg-neutral-900/70 dark:text-neutral-100 dark:hover:border-neutral-600 dark:hover:bg-neutral-800"
    >
      <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-lg bg-white text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400">
        {favicon ? (
          // biome-ignore lint/performance/noImgElement: This is a cached, embedded favicon.
          <img
            src={favicon}
            alt=""
            width={20}
            height={20}
            className="m-0 size-5 rounded-sm object-contain"
          />
        ) : (
          <LinkIcon size={18} aria-hidden="true" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block break-words text-base font-semibold leading-snug">
          {label.trim() || metadata.title || href}
        </span>
        {metadata.description && (
          <span className="mt-1.5 line-clamp-2 break-words text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
            {metadata.description}
          </span>
        )}
        <span className="mt-3 block truncate font-mono text-xs text-neutral-500 dark:text-neutral-400">
          {hostname}
        </span>
      </span>
      <ArrowUpRight
        size={17}
        aria-hidden="true"
        className="shrink-0 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      />
    </a>
  );
}
