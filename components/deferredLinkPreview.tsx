"use client";

import { type ComponentProps, useEffect, useState } from "react";
import type { BrowserLinkPreview } from "@/utils/browser-link-preview";
import { InlineLinkContent, LinkPreviewContent } from "./linkPreviewContent";

function useBrowserLinkPreview(href: string) {
  const [result, setResult] = useState<{
    href: string;
    preview: BrowserLinkPreview | null;
  } | null>(null);
  useEffect(() => {
    let active = true;
    // Load the HTML parser only when a build-time preview was unavailable.
    void import("@/utils/browser-link-preview")
      .then(({ getBrowserLinkPreview }) => getBrowserLinkPreview(href))
      .then((preview) => {
        if (active) setResult({ href, preview });
      })
      .catch(() => {
        // Offline and CORS-blocked pages remain ordinary, usable links.
      });
    return () => {
      active = false;
    };
  }, [href]);
  return result?.href === href ? result.preview : null;
}

export function DeferredInlineLink({
  href,
  ...props
}: ComponentProps<"a"> & { href: string }) {
  const preview = useBrowserLinkPreview(href);
  return (
    <InlineLinkContent
      {...props}
      href={href}
      metadata={preview?.metadata ?? null}
      favicon={preview?.favicon ?? null}
    />
  );
}

export function DeferredLinkPreview({
  href,
  label,
}: {
  href: string;
  label: string;
}) {
  const preview = useBrowserLinkPreview(href);
  return (
    <LinkPreviewContent
      href={href}
      label={label}
      metadata={preview?.metadata ?? null}
      favicon={preview?.favicon ?? null}
    />
  );
}
