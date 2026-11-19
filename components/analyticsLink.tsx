"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { trackEvent } from "@/lib/analytics";

export default function AnalyticsLink({
  source,
  destination,
  ...props
}: ComponentProps<typeof Link> & { source: string; destination: string }) {
  return (
    <Link
      {...props}
      onClick={(event) => {
        trackEvent("content_navigation", { source, destination });
        props.onClick?.(event);
      }}
    />
  );
}
