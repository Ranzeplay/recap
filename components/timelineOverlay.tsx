"use client";

import {
  Button,
  Description,
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react";
import dayjs from "dayjs";
import localeData from "dayjs/plugin/localeData";
import { X } from "lucide-react";
import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { dayjsLocaleMap, type Locale } from "@/lib/i18n/config";
import { TimelineMeta } from "@/models/timeline";
import { timelineEventHref } from "@/utils/timeline-href";
import "dayjs/locale/zh-cn";

dayjs.extend(localeData);

function Scrubber({
  timeline,
  visible,
  setVisible,
  closeDialog,
  locale,
  ariaLabel,
}: {
  timeline: TimelineMeta;
  visible: boolean;
  setVisible: (v: boolean) => void;
  closeDialog: () => void;
  locale: Locale;
  ariaLabel: string;
}) {
  const [markerX, setMarkerX] = useState<number | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLFieldSetElement>(null);
  const [dropdownPosition, setDropdownPosition] = useState({ left: 0, top: 0 });

  const eventsPerMonth = Array.from({ length: 12 }, (_, i) => {
    const month = i + 1;
    const seen = new Set<string>();
    return timeline.events
      .filter((e) => e.beginMonth === month)
      .filter((e) => {
        if (seen.has(e.title)) return false;
        seen.add(e.title);
        return true;
      }).length;
  });

  const maxEvents = Math.max(...eventsPerMonth);

  const backgroundStops = eventsPerMonth
    .map((count, i) => {
      const start = (i / 12) * 100;
      const end = ((i + 1) / 12) * 100;
      const intensity = maxEvents > 0 ? count / maxEvents : 0;
      const opacity = 0.05 + intensity * 0.3; // from 0.05 to 0.35
      const color = `rgba(0,0,0,${opacity})`;
      return `${color} ${start}% ${end}%`;
    })
    .join(", ");

  const updateFromClientX = (clientX: number, el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
    setMarkerX(x);
    setVisible(true);
  };

  const percent =
    markerX != null && ref.current
      ? (markerX / ref.current.getBoundingClientRect().width) * 100
      : 0;
  const selectedMonth = Math.min(12, Math.floor((percent / 100) * 12) + 1);
  const eventsInMonth = (() => {
    const seen = new Set<string>();
    return timeline.events
      .filter((e) => e.beginMonth === selectedMonth)
      .filter((e) => {
        if (seen.has(e.title)) return false;
        seen.add(e.title);
        return true;
      });
  })();
  const itemsPerColumn = 4;
  const columns = [] as Array<typeof eventsInMonth>;
  for (let i = 0; i < eventsInMonth.length; i += itemsPerColumn) {
    columns.push(eventsInMonth.slice(i, i + itemsPerColumn));
  }

  useLayoutEffect(() => {
    if (!visible || markerX == null) return;
    const scrubber = ref.current;
    const dropdown = dropdownRef.current;
    if (!scrubber || !dropdown) return;

    const updatePosition = () => {
      const rect = scrubber.getBoundingClientRect();
      const popup = dropdown.getBoundingClientRect();
      const padding = 8;
      const left = Math.max(
        padding,
        Math.min(
          rect.left + markerX - popup.width / 2,
          document.documentElement.clientWidth - popup.width - padding,
        ),
      );
      const top = Math.max(
        padding,
        Math.min(rect.bottom, window.innerHeight - popup.height - padding),
      );
      setDropdownPosition((previous) => {
        const next = { left: left - rect.left, top: top - rect.top };
        return previous.left === next.left && previous.top === next.top
          ? previous
          : next;
      });
    };

    updatePosition();
    const observer = new ResizeObserver(updatePosition);
    observer.observe(scrubber);
    observer.observe(dropdown);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [markerX, visible]);

  return (
    <div
      ref={ref}
      className="w-[85vw] sm:w-[75vw] h-5 sm:h-6 rounded-md relative cursor-crosshair touch-none"
      role="slider"
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      tabIndex={0}
      style={{
        backgroundColor: "#e5e5e5",
        backgroundImage: `linear-gradient(to right, ${backgroundStops})`,
      }}
      onClick={(e) => {
        e.stopPropagation();
        updateFromClientX(e.clientX, e.currentTarget);
      }}
      onPointerEnter={(e) => {
        updateFromClientX(e.clientX, e.currentTarget as HTMLElement);
      }}
      onPointerMove={(e) => {
        updateFromClientX(e.clientX, e.currentTarget as HTMLElement);
      }}
      onPointerDown={(e) => {
        (e.target as Element).setPointerCapture?.(e.pointerId);
        updateFromClientX(e.clientX, e.currentTarget as HTMLElement);
      }}
      onPointerUp={(e) => {
        (e.target as Element).releasePointerCapture?.(e.pointerId);
      }}
      onPointerLeave={() => setVisible(false)}
      onKeyDown={(e) => {
        const el = e.currentTarget as HTMLElement;
        const rect = el.getBoundingClientRect();
        const step = Math.max(4, rect.width * 0.02); // 2% or 4px
        setMarkerX((prev) => {
          const cur = prev ?? rect.width / 2;
          if (e.key === "ArrowLeft") return Math.max(0, cur - step);
          if (e.key === "ArrowRight") return Math.min(rect.width, cur + step);
          if (e.key === "Home") return 0;
          if (e.key === "End") return rect.width;
          return cur;
        });
        setVisible(true);
      }}
    >
      <div
        aria-hidden
        className="__slice_marker__"
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          width: 2,
          background: "rgba(0,0,0,0.85)",
          transform: "translateX(-50%)",
          pointerEvents: "none",
          display: visible && markerX != null ? "block" : "none",
          left: markerX != null ? `${markerX}px` : undefined,
        }}
      />
      {visible && markerX != null && eventsInMonth.length > 0 && (
        <fieldset
          ref={dropdownRef}
          aria-label={dayjs.months()[selectedMonth - 1]}
          className="absolute bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded shadow-lg p-2 sm:p-3 z-100 min-w-0 cursor-auto touch-auto w-max overflow-y-auto"
          style={{
            left: dropdownPosition.left,
            top: dropdownPosition.top,
            maxWidth: "min(calc(100vw - 1rem), 24rem)",
            maxHeight: "calc(100dvh - 1rem)",
          }}
          onPointerMove={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
        >
          <p className="mb-1 text-sm sm:text-base font-medium">
            {dayjs.months()[selectedMonth - 1]}
          </p>
          <div className="flex flex-wrap items-start gap-x-3 gap-y-2 sm:gap-x-4">
            {columns.map((columnEvents, columnIndex) => (
              <div
                key={`column-${columnIndex.toString()}`}
                className="space-y-1 min-w-0 w-fit max-w-full"
              >
                {columnEvents.map((event, i) => (
                  <Link
                    key={`${columnIndex.toString()}-${i.toString()}`}
                    href={timelineEventHref(
                      locale,
                      timeline.year,
                      event.slug,
                      event.fragment,
                    )}
                    className="block text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 transition-all hover:underline whitespace-normal break-words w-fit max-w-full"
                    onClick={() => {
                      trackEvent("content_navigation", {
                        source: "timeline_overlay",
                        destination: `${timeline.year}/${event.slug}`,
                      });
                      closeDialog();
                    }}
                  >
                    {event.title}
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </fieldset>
      )}
    </div>
  );
}

export default function TimelineOverlay({
  timelineEnc,
  children,
  className,
  locale,
  labels,
  ariaLabel,
}: {
  timelineEnc: string;
  className?: string;
  children?: React.ReactNode;
  locale: Locale;
  labels: {
    buttonLabel: string;
    title: string;
    description: string;
    close: string;
    scrubberAriaLabel: string;
  };
  ariaLabel?: string;
}) {
  const timeline = TimelineMeta.fromJSON(JSON.parse(timelineEnc));

  const [isOpen, setIsOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  dayjs.locale(dayjsLocaleMap[locale]);

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        className={className}
        aria-label={ariaLabel ?? labels.buttonLabel}
      >
        {children || <span className="underline">{labels.buttonLabel}</span>}
      </Button>
      <Dialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        className="relative z-9999"
        transition
      >
        <DialogBackdrop
          transition
          className="fixed inset-0 bg-white/50 dark:bg-black/50 backdrop-blur-sm transition-opacity duration-300 ease-out data-closed:opacity-0"
        />
        <div className="fixed inset-0 flex w-screen items-center justify-center p-3 sm:p-4">
          <DialogPanel
            className="relative space-y-4 sm:space-y-8 bg-white dark:bg-neutral-900 p-4 sm:p-6 rounded-xl border border-neutral-200 dark:border-neutral-700 shadow-lg max-w-[95vw] sm:max-w-none overflow-visible w-fit transition duration-300 ease-out data-closed:scale-95 data-closed:opacity-0"
            onClick={() => setVisible(false)}
          >
            <Button
              type="button"
              aria-label={labels.close}
              onClick={() => setIsOpen(false)}
              className="absolute top-2 right-2 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-800 dark:hover:text-neutral-200 cursor-pointer transition-colors touch-target"
            >
              <X size={20} aria-hidden="true" />
            </Button>
            <div className="flex flex-col gap-y-1.5 sm:gap-y-2">
              <DialogTitle className="font-bold text-base sm:text-lg">
                {labels.title}
              </DialogTitle>
              <Description className="text-neutral-500 dark:text-neutral-400 text-sm sm:text-base">
                {labels.description}
              </Description>
            </div>
            <Scrubber
              timeline={timeline}
              visible={visible}
              setVisible={setVisible}
              closeDialog={() => setIsOpen(false)}
              locale={locale}
              ariaLabel={labels.scrubberAriaLabel}
            />
          </DialogPanel>
        </div>
      </Dialog>
    </>
  );
}
