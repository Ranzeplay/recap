"use client";

import { type ReactNode, useLayoutEffect, useRef } from "react";

const gap = 12;

export default function TimelineLayout({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root || !children) return;

    const categories = root.querySelectorAll<HTMLElement>(
      "[data-timeline-category]",
    );
    const labels = root.querySelectorAll<HTMLElement>("[data-timeline-label]");
    const cards = root.querySelectorAll<HTMLElement>("[data-timeline-event]");

    const updateLayout = () => {
      categories.forEach((category, categoryIndex) => {
        const events = Array.from(
          category.querySelectorAll<HTMLElement>("[data-timeline-event]"),
        ).sort((a, b) => a.offsetLeft - b.offsetLeft);
        const rows: { right: number; height: number; cards: HTMLElement[] }[] =
          [];

        for (const card of events) {
          const left = card.offsetLeft;
          let row = rows.find((candidate) => candidate.right + gap <= left);
          if (!row) {
            row = { right: 0, height: 0, cards: [] };
            rows.push(row);
          }
          row.right = left + card.offsetWidth;
          row.height = Math.max(row.height, card.offsetHeight);
          row.cards.push(card);
        }

        let top = gap;
        for (const row of rows) {
          for (const card of row.cards) card.style.top = `${top}px`;
          top += row.height + gap;
        }
        const height = `${Math.max(70, top)}px`;
        category.style.height = height;
        if (labels[categoryIndex]) labels[categoryIndex].style.height = height;
      });
    };

    updateLayout();
    const observer = new ResizeObserver(updateLayout);
    // Card widths and heights also change when fonts finish loading.
    for (const card of cards) observer.observe(card);
    window.addEventListener("resize", updateLayout);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateLayout);
    };
  }, [children]);

  return (
    <div ref={ref} className="relative w-full mb-12 sm:mb-18">
      {children}
    </div>
  );
}
