"use client";

import { useEffect } from "react";

export default function FontReadyGate() {
  useEffect(() => {
    const root = document.documentElement;
    const markReady = () => root.classList.add("fonts-ready");
    const markLoading = () => root.classList.remove("fonts-ready");

    document.fonts.addEventListener("loading", markLoading);
    document.fonts.addEventListener("loadingdone", markReady);
    void document.fonts.ready.then(markReady);

    return () => {
      document.fonts.removeEventListener("loading", markLoading);
      document.fonts.removeEventListener("loadingdone", markReady);
    };
  }, []);

  return null;
}
