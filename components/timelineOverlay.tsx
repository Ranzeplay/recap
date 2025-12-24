"use client";

import { Button, Description, Dialog, DialogPanel, DialogTitle } from "@headlessui/react";
import dayjs from "dayjs";
import localeData from "dayjs/plugin/localeData";
import { useRef, useState } from "react";
import { TimelineMeta } from "@/models/timeline";

dayjs.extend(localeData);

function Scrubber({ timeline }: { timeline: TimelineMeta }) {
  const [markerX, setMarkerX] = useState<number | null>(null);
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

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

  const backgroundStops = eventsPerMonth.map((count, i) => {
    const start = (i / 12) * 100;
    const end = ((i + 1) / 12) * 100;
    const intensity = maxEvents > 0 ? count / maxEvents : 0;
    const opacity = 0.2 + intensity * 0.6; // from 0.2 to 0.8
    const color = `rgba(0,0,0,${opacity})`;
    return `${color} ${start}% ${end}%`;
  }).join(', ');

  const updateFromClientX = (clientX: number, el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
    setMarkerX(x);
    setVisible(true);
  };

  const percent = markerX != null && ref.current ? (markerX / ref.current.getBoundingClientRect().width) * 100 : 0;
  const selectedMonth = Math.floor((percent / 100) * 12) + 1;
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

  return (
    <div
      ref={ref}
      className="w-[75vw] h-6 rounded-md relative cursor-crosshair"
      role="slider"
      aria-label="Timeline scrubber"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      tabIndex={0}
      style={{
        backgroundColor: '#e5e5e5',
        backgroundImage: `linear-gradient(to right, ${backgroundStops})`,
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
        <div
          className="absolute top-6 bg-white border border-neutral-300 rounded shadow-lg p-3 z-100 max-h-40 overflow-y-auto min-w-50"
          style={{
            left: `${markerX}px`,
            transform: "translateX(-50%)",
          }}
        >
          <p className="mb-2">{dayjs.months()[selectedMonth - 1]}</p>
          {eventsInMonth.map((event) => (
            <a
              key={event.slug}
              href={`/${timeline.year}/${event.slug}`}
              className="block text-sm text-neutral-600 hover:text-neutral-800 transition-all hover:underline"
            >
              {event.title}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

export default function TimelineOverlay({ timelineEnc }: { timelineEnc: string }) {
    const timeline = TimelineMeta.fromJSON(JSON.parse(timelineEnc));

    const [isOpen, setIsOpen] = useState(false);

    return (
      <>
        <Button onClick={() => setIsOpen(true)}>Open dialog</Button>
        <Dialog
          open={isOpen}
          onClose={() => setIsOpen(false)}
          className="relative z-9999"
        >
          <div className="fixed inset-0 flex w-screen items-center justify-center p-4 bg-white/50 backdrop-blur-sm">
            <DialogPanel className="space-y-8 bg-white p-6 rounded-xl border border-neutral-200 shadow-lg">
              <div className="flex flex-col gap-y-2">
                <DialogTitle className="font-bold">Time Travel</DialogTitle>
                <Description className="text-neutral-500">
                  Time shift to explore different events.
                </Description>
              </div>
              <Scrubber timeline={timeline} />
              <div className="flex flex-row-reverse gap-4">
                <Button
                  className="px-4 py-2 bg-neutral-50 rounded cursor-pointer hover:bg-neutral-100 shadow transition-all"
                  onClick={() => setIsOpen(false)}
                >
                  Close
                </Button>
              </div>
            </DialogPanel>
          </div>
        </Dialog>
      </>
    );
}
