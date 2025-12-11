/* eslint-disable qwik/no-use-visible-task */
/** biome-ignore-all lint/correctness/noQwikUseVisibleTask: We need that since we are using `window` */

// Originally from: https://stackoverflow.com/a/62497293/10890267

import { useSignal, useVisibleTask$ } from '@builder.io/qwik';

// Enum for scroll directions
export enum ScrollDirection {
  UP = "up",
  DOWN = "down",
  NONE = "none"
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
export const useScrollingDirection = (options: UseScrollingDirectionOptions = {}) => {
  const { 
    threshold = 0,
    initialDirection = ScrollDirection.NONE 
  } = options;
  
  const scrollDir = useSignal<ScrollDirection>(initialDirection);

  useVisibleTask$(({ cleanup }) => {
    let lastScrollY = window.pageYOffset;
    let ticking = false;

    const updateScrollDir = () => {
      const scrollY = window.pageYOffset;

      if (Math.abs(scrollY - lastScrollY) < threshold) {
        ticking = false;
        return;
      }
      
      scrollDir.value = scrollY > lastScrollY ? ScrollDirection.DOWN : ScrollDirection.UP;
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

    cleanup(() => window.removeEventListener("scroll", onScroll));
  });

  return scrollDir;
};
