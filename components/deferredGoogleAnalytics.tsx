"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { initializeAnalytics } from "@/lib/analytics";

export default function DeferredGoogleAnalytics({ gaId }: { gaId: string }) {
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    // Configure the standard Google queue immediately so the initial page and
    // early interactions are recorded even while its network script is deferred.
    initializeAnalytics(gaId);
    let idleHandle: number | undefined;
    let timeoutHandle: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;
    let observer: MutationObserver | undefined;
    let scheduled = false;

    const loadWhenIdle = () => {
      if (cancelled) return;
      setShouldLoad(true);
    };

    const scheduleIdleLoad = () => {
      // Font loading may start after window.load during hydration. Give the
      // existing no-swap gate priority over analytics network and execution.
      if (
        scheduled ||
        document.readyState !== "complete" ||
        !document.documentElement.classList.contains("fonts-ready")
      )
        return;
      scheduled = true;
      observer?.disconnect();
      if ("requestIdleCallback" in window) {
        idleHandle = window.requestIdleCallback(loadWhenIdle, {
          timeout: 2500,
        });
      } else {
        timeoutHandle = setTimeout(loadWhenIdle, 1000);
      }
    };

    observer = new MutationObserver(scheduleIdleLoad);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    window.addEventListener("load", scheduleIdleLoad, { once: true });
    scheduleIdleLoad();

    return () => {
      cancelled = true;
      observer?.disconnect();
      window.removeEventListener("load", scheduleIdleLoad);
      if (idleHandle !== undefined && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleHandle);
      }
      if (timeoutHandle !== undefined) clearTimeout(timeoutHandle);
    };
  }, [gaId]);

  return shouldLoad ? (
    <Script
      id="google-analytics"
      src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`}
      strategy="afterInteractive"
    />
  ) : null;
}
