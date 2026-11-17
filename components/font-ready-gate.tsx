"use client";

import { useEffect } from "react";

export default function FontReadyGate() {
  useEffect(() => {
    const root = document.documentElement;
    let mounted = true;
    const markReady = () => {
      if (mounted && document.fonts.status === "loaded") {
        root.classList.add("fonts-ready");
      }
    };
    const markLoading = () => root.classList.remove("fonts-ready");

    document.fonts.addEventListener("loading", markLoading);
    document.fonts.addEventListener("loadingdone", markReady);
    void document.fonts.ready.then(markReady);

    return () => {
      mounted = false;
      document.fonts.removeEventListener("loading", markLoading);
      document.fonts.removeEventListener("loadingdone", markReady);
    };
  }, []);

  return (
    <div
      className="font-loading-shell bg-white dark:bg-neutral-950"
      aria-hidden="true"
    >
      <div className="h-16 border-b border-neutral-200 dark:border-neutral-800 px-6 flex items-center">
        <div className="image-skeleton h-6 w-40 rounded" />
      </div>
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
  );
}
