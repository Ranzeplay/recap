"use client";

import { type ReactNode, useLayoutEffect, useRef } from "react";

const gap = 12;

export default function TimelineLayout({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const scroller = ref.current?.querySelector<HTMLElement>(
      "[data-timeline-scroller]",
    );
    if (!scroller || !children) return;

    let drag: { x: number; scrollLeft: number } | null = null;
    let didDrag = false;

    const startDrag = (event: MouseEvent) => {
      didDrag = false;
      if (event.button !== 0 || scroller.scrollWidth <= scroller.clientWidth) {
        return;
      }

      // Leave the native scrollbar's track and thumb to the browser.
      const bounds = scroller.getBoundingClientRect();
      if (event.clientY >= bounds.top + scroller.clientHeight) return;

      event.preventDefault();
      drag = {
        x: event.clientX,
        scrollLeft: scroller.scrollLeft,
      };
    };

    const moveDrag = (event: MouseEvent) => {
      if (!drag) return;
      if (!didDrag && Math.abs(event.clientX - drag.x) < 4) return;
      didDrag = true;
      event.preventDefault();
      scroller.dataset.dragging = "true";
      scroller.scrollLeft = drag.scrollLeft - (event.clientX - drag.x);
    };

    const endDrag = () => {
      drag = null;
      delete scroller.dataset.dragging;
    };

    const preventDrag = (event: DragEvent) => event.preventDefault();
    const preventClickAfterDrag = (event: MouseEvent) => {
      // A normal click (including keyboard activation) still opens an entry.
      if (didDrag && event.detail > 0) {
        event.preventDefault();
        event.stopPropagation();
        didDrag = false;
      }
    };

    scroller.addEventListener("mousedown", startDrag);
    scroller.addEventListener("dragstart", preventDrag);
    scroller.addEventListener("click", preventClickAfterDrag, true);
    window.addEventListener("mousemove", moveDrag);
    window.addEventListener("mouseup", endDrag);
    window.addEventListener("blur", endDrag);
    return () => {
      scroller.removeEventListener("mousedown", startDrag);
      scroller.removeEventListener("dragstart", preventDrag);
      scroller.removeEventListener("click", preventClickAfterDrag, true);
      window.removeEventListener("mousemove", moveDrag);
      window.removeEventListener("mouseup", endDrag);
      window.removeEventListener("blur", endDrag);
      endDrag();
    };
  }, [children]);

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
