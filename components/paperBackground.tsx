"use client";

import { useEffect, useRef } from "react";
import { drawPaperTexture } from "@/utils/paper-texture";

export default function PaperBackground() {
  const background = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = background.current;
    if (!canvas) return;
    const root = document.documentElement;
    let frame = 0;
    let dark = root.classList.contains("dark");
    const render = () => {
      frame = 0;
      drawPaperTexture(canvas, {
        width: window.innerWidth,
        height: window.innerHeight,
        dark,
        pixelRatio: window.devicePixelRatio || 1,
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };
    const observer = new MutationObserver(() => {
      const nextDark = root.classList.contains("dark");
      if (nextDark !== dark) {
        dark = nextDark;
        schedule();
      }
    });
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["class"],
    });
    window.addEventListener("resize", schedule, { passive: true });
    render();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-1 bg-paper-texture blur-[2px] print:hidden"
    >
      <canvas ref={background} className="block size-full" />
    </div>
  );
}
