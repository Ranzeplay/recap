// biome-ignore-all lint/a11y/noNoninteractiveTabindex: Focusable tooltip trigger allows keyboard access to its description.

"use client";

import { type ComponentProps, type ReactNode, useId } from "react";

export default function Tooltip({
  content,
  children,
  link,
}: {
  content: ReactNode;
  children: ReactNode;
  link?: ComponentProps<"a">;
}) {
  const tooltipId = useId();

  const tooltip = (
    <span
      id={tooltipId}
      role="tooltip"
      className={`pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 w-max max-w-64 -translate-x-1/2 rounded-md border border-neutral-200 bg-white px-2.5 text-left indent-0 font-sans text-xs font-normal leading-relaxed text-neutral-900 no-underline opacity-0 shadow-lg transition-opacity group-hover/tooltip:opacity-100 group-focus-visible/tooltip:opacity-100 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 ${link ? "not-prose flex h-12 items-center" : "block"}`}
    >
      {content}
    </span>
  );

  if (link) {
    return (
      <a
        {...link}
        className={`${link.className ?? ""} group/tooltip relative`}
        aria-describedby={[link["aria-describedby"], tooltipId]
          .filter(Boolean)
          .join(" ")}
      >
        {children}
        {tooltip}
      </a>
    );
  }

  return (
    <span
      tabIndex={0}
      aria-describedby={tooltipId}
      className="group/tooltip relative inline-block cursor-help border-b border-dotted border-current focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      {children}
      {tooltip}
    </span>
  );
}
