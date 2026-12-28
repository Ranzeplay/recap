"use client";

import type { Toc } from "@stefanprobst/rehype-extract-toc";
import { ArrowUp, Loader, Menu } from "lucide-react";
import { useEffect, useState } from "react";
import { notoSans } from "@/app/fonts/sans";
import { trackEvent } from "@/lib/analytics";
import type { Locale } from "@/lib/i18n/config";
import ReturnToTop from "./returnToTop";
import TimelineOverlay from "./timelineOverlay";

export const TableOfContents = ({
  toc,
  collectionTimelineJson,
  showTimelineControl,
  locale,
  labels,
  timelineOverlayLabels,
}: {
  toc: Toc;
  collectionTimelineJson: string;
  showTimelineControl?: boolean;
  locale: Locale;
  labels: {
    readSuffix: string;
    timelineLabel: string;
    backToTopLabel: string;
  };
  timelineOverlayLabels: {
    buttonLabel: string;
    title: string;
    description: string;
    close: string;
    scrubberAriaLabel: string;
  };
}) => {
  const [activeId, setActiveId] = useState<string>("");
  const [progress, setProgress] = useState<number>(0);

  useEffect(() => {
    const headings = document.querySelectorAll(
      ".article-content :is(h1, h2, h3, h4, h5, h6)[id]:not([data-virtual-anchor])",
    );
    const headingElements = Array.from(headings) as HTMLElement[];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      {
        rootMargin: "-20% 0px -80% 0px",
        threshold: 0,
      },
    );

    for (const heading of headingElements) {
      observer.observe(heading);
    }
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const docHeight =
          document.documentElement.scrollHeight - window.innerHeight;
        setProgress(
          docHeight > 0 ? Math.min(100, (window.scrollY / docHeight) * 100) : 0,
        );
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className={`flex flex-col gap-y-8 ${notoSans.className}`}>
      {showTimelineControl && (
        <TimelineOverlay
          timelineEnc={collectionTimelineJson}
          className="flex flex-row gap-x-1 items-center text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-100 cursor-pointer transition-colors text-sm group"
          locale={locale}
          labels={timelineOverlayLabels}
        >
          <Menu size={16} className="group-hover:animate-bounce-subtle" />
          <span className="text-sm">{labels.timelineLabel}</span>
        </TimelineOverlay>
      )}

      <TocList items={toc} activeId={activeId} />

      <span className="border border-gray-300 dark:border-neutral-700" />

      <div className="flex flex-col gap-y-4">
        <div className="flex flex-row items-center gap-x-1 text-sm text-neutral-500 dark:text-neutral-400">
          <Loader size={16} />
          <span>
            {Math.round(progress)}% {labels.readSuffix}
          </span>
        </div>

        <ReturnToTop
          thresholdPercentage={15}
          className="flex flex-row gap-x-1 items-center text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-100 cursor-pointer transition-colors text-sm group"
          ariaLabel={labels.backToTopLabel}
        >
          <ArrowUp size={16} className="group-hover:animate-bounce-subtle" />
          <span className="text-sm">{labels.backToTopLabel}</span>
        </ReturnToTop>
      </div>
    </div>
  );
};

const TocList = ({
  items,
  activeId,
  className,
}: {
  items: Toc;
  activeId: string;
  className?: string;
}) => {
  return (
    <ul
      className={`flex flex-col gap-y-1.5 text-sm text-neutral-600 dark:text-neutral-400 ${className ?? ""}`}
    >
      {items.map((item, index) => (
        <li
          key={item.id}
          className="flex flex-col gap-y-1.5 animate-fade-in-left opacity-0 w-fit"
          style={{ animationDelay: `${index * 50}ms` }}
        >
          <a
            href={`#${item.id}`}
            onClick={() => {
              if (item.id) trackEvent("toc_select", { section: item.id });
            }}
            className={`link-underline transition-all duration-200 w-fit ${
              activeId === item.id
                ? "text-neutral-800 dark:text-neutral-100 translate-x-1"
                : "hover:text-neutral-700 dark:hover:text-neutral-200"
            }`}
          >
            {item.value}
          </a>
          {item.children && item.children.length > 0 && (
            <TocList
              items={item.children}
              activeId={activeId}
              className="ml-2 w-fit"
            />
          )}
        </li>
      ))}
    </ul>
  );
};

export default TableOfContents;
