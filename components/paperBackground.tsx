"use client";

import { useEffect, useRef } from "react";
import { createPaperLines } from "@/utils/paper-texture";

export default function PaperBackground() {
  const background = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = background.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    let frame = 0;
    let dark = document.documentElement.classList.contains("dark");
    const render = () => {
      frame = 0;
      const width = window.innerWidth;
      const height = window.innerHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      const lines = createPaperLines(width, height);
      for (const line of lines) {
        // A dark groove and a shifted highlight give each fiber relief.
        context.lineWidth = line.weight;
        context.strokeStyle = dark
          ? `rgba(0,0,0,${line.opacity * 0.4})`
          : `rgba(83,91,100,${line.opacity * 0.22})`;
        context.beginPath();
        context.moveTo(line.x1 + 0.7, line.y1 + 0.7);
        context.lineTo(line.x2 + 0.7, line.y2 + 0.7);
        context.stroke();
        context.strokeStyle = `rgba(255,255,255,${line.opacity * (dark ? 0.3 : 0.85)})`;
        context.beginPath();
        context.moveTo(line.x1, line.y1);
        context.lineTo(line.x2, line.y2);
        context.stroke();
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };
    const observer = new MutationObserver(() => {
      const nextDark = document.documentElement.classList.contains("dark");
      if (nextDark !== dark) {
        dark = nextDark;
        schedule();
      }
    });
    observer.observe(document.documentElement, {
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
    <div className="paper-background" aria-hidden="true">
      <canvas ref={background} />
    </div>
  );
}
