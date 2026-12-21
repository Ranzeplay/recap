// biome-ignore-all lint/a11y/noNoninteractiveTabindex: Focusable tooltip trigger allows keyboard access to its description.

"use client";

import { type ReactNode, useId } from "react";

export default function Tooltip({
  content,
  children,
}: {
  content: string;
  children: ReactNode;
}) {
  const tooltipId = useId();

  return (
    <span
      tabIndex={0}
      aria-describedby={tooltipId}
      className="group/tooltip relative inline-block cursor-help border-b border-dotted border-current focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      {children}
      <span
        id={tooltipId}
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 w-max max-w-64 -translate-x-1/2 rounded-md bg-neutral-900 px-2.5 py-1.5 text-left font-sans text-xs font-normal leading-relaxed text-white opacity-0 shadow-lg transition-opacity group-hover/tooltip:opacity-100 group-focus-visible/tooltip:opacity-100 dark:bg-neutral-100 dark:text-neutral-900"
      >
        {content}
      </span>
    </span>
  );
}
