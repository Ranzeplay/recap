"use client";

import { useEffect } from "react";

export default function FontReadyGate() {
  useEffect(() => {
    const root = document.documentElement;
    let mounted = true;
    let waiting = false;

    const waitForFonts = async () => {
      if (waiting) return;
      waiting = true;

      // Hidden text may not cause WebKit to request its fonts on its own.
      const textByFont = new Map<string, string>();
      for (const region of document.querySelectorAll(
        ".font-content, .font-navigation",
      )) {
        const walker = document.createTreeWalker(region, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          const text = walker.currentNode.textContent;
          const parent = walker.currentNode.parentElement;
          if (!text?.trim() || !parent) continue;
          const style = getComputedStyle(parent);
          const font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
          textByFont.set(font, (textByFont.get(font) ?? "") + text);
        }
      }
      await Promise.allSettled(
        Array.from(textByFont, ([font, text]) =>
          document.fonts.load(font, text),
        ),
      );
      await document.fonts.ready;
      waiting = false;
      if (!mounted) return;
      root.classList.add("fonts-ready");
      root.classList.add("navigation-fonts-ready");
    };
    const markLoading = () => {
      root.classList.remove("fonts-ready");
      void waitForFonts();
    };

    document.fonts.addEventListener("loading", markLoading);
    void waitForFonts();

    return () => {
      mounted = false;
      document.fonts.removeEventListener("loading", markLoading);
    };
  }, []);

  return (
    <div className="font-loading-shell" aria-hidden="true">
      <div className="font-loading-navigation h-12 sm:h-14 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900 px-3 sm:px-4 md:px-6 flex items-center">
        <div className="image-skeleton h-6 w-40 rounded" />
      </div>
      <div className="font-loading-page bg-white dark:bg-neutral-950">
        <div className="max-w-4xl mx-auto px-6 pt-16 space-y-6">
          <div className="image-skeleton h-12 w-2/3 rounded" />
          <div className="image-skeleton h-4 w-1/3 rounded" />
          <div className="pt-8 space-y-4">
            <div className="image-skeleton h-4 w-full rounded" />
            <div className="image-skeleton h-4 w-full rounded" />
            <div className="image-skeleton h-4 w-5/6 rounded" />
          </div>
        </div>
      </div>
    </div>
  );
}
