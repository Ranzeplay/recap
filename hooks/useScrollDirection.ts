// Originally from: https://stackoverflow.com/a/62497293/10890267

import { useEffect, useState } from "react";

// Enum for scroll directions
export enum ScrollDirection {
  UP = "up",
  DOWN = "down",
  NONE = "none",
}

interface UseScrollingDirectionOptions {
  threshold?: number;
  initialDirection?: ScrollDirection;
}

/**
 * A custom hook that tracks the scroll direction
 * @param options Configuration options
 * @param options.threshold The minimum amount of scroll required before direction changes
 * @param options.initialDirection The initial scroll direction
 * @returns The current scroll direction signal
 */
export const useScrollingDirection = (
  options: UseScrollingDirectionOptions = {},
) => {
  const { threshold = 0, initialDirection = ScrollDirection.NONE } = options;

  const [scrollDir, setScrollDir] = useState<ScrollDirection>(initialDirection);

  useEffect(() => {
    let lastScrollY = window.pageYOffset;
    let ticking = false;

    const updateScrollDir = () => {
      const scrollY = window.pageYOffset;

      if (Math.abs(scrollY - lastScrollY) < threshold) {
        ticking = false;
        return;
      }

      setScrollDir(
        scrollY > lastScrollY ? ScrollDirection.DOWN : ScrollDirection.UP,
      );
      lastScrollY = scrollY > 0 ? scrollY : 0;
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updateScrollDir);
        ticking = true;
      }
    };

    window.addEventListener("scroll", onScroll);

    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);

  return scrollDir;
};
