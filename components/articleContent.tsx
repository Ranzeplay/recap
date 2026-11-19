"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { trackEvent } from "@/lib/analytics";

interface ArticleContentProps {
  children: ReactNode;
  className?: string;
}

export function ArticleContent({
  children,
  className = "",
}: ArticleContentProps) {
  const container = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    const reported = new Set<number>();
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const article = container.current?.querySelector("article");
        if (!article) return;
        const rect = article.getBoundingClientRect();
        if (rect.height <= 0) return;
        const progress = ((window.innerHeight - rect.top) / rect.height) * 100;
        for (const milestone of [25, 50, 75, 100]) {
          if (progress >= milestone && !reported.has(milestone)) {
            reported.add(milestone);
            trackEvent("article_progress", { percent: String(milestone) });
          }
        }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return (
    <div ref={container} className={className}>
      {children}
    </div>
  );
}

export default ArticleContent;
