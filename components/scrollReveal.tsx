"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

type AnimationType =
  | "fade-in"
  | "fade-in-up"
  | "fade-in-down"
  | "fade-in-left"
  | "fade-in-right"
  | "scale-in";

interface ScrollRevealProps {
  children: ReactNode;
  animation?: AnimationType;
  delay?: number;
  duration?: number;
  threshold?: number;
  className?: string;
  once?: boolean;
}

export function ScrollReveal({
  children,
  animation = "fade-in-up",
  delay = 0,
  duration = 400,
  threshold = 0,
  className = "",
  once = true,
}: ScrollRevealProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [hasAnimated, setHasAnimated] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    let revealTimeout: ReturnType<typeof setTimeout> | undefined;
    let revealScheduled = false;
    const reveal = () => {
      if (revealScheduled) return;
      revealScheduled = true;
      revealTimeout = setTimeout(() => {
        setIsVisible(true);
        setHasAnimated(true);
      }, 10);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          reveal();
          if (once) {
            observer.unobserve(element);
          }
        } else if (!once) {
          setIsVisible(false);
          revealScheduled = false;
        }
      },
      {
        threshold,
        rootMargin: "0px",
      },
    );

    observer.observe(element);
    const bounds = element.getBoundingClientRect();
    if (bounds.bottom > 0 && bounds.top < window.innerHeight) {
      reveal();
      if (once) observer.unobserve(element);
    }

    return () => {
      if (revealTimeout) clearTimeout(revealTimeout);
      observer.unobserve(element);
    };
  }, [threshold, once]);

  // Determine initial transform based on animation type
  const getInitialTransform = () => {
    switch (animation) {
      case "fade-in-up":
        return "translateY(20px)";
      case "fade-in-down":
        return "translateY(-20px)";
      case "fade-in-left":
        return "translateX(-20px)";
      case "fade-in-right":
        return "translateX(20px)";
      case "scale-in":
        return "scale(0.95)";
      default:
        return "none";
    }
  };

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? "none" : getInitialTransform(),
        transition:
          hasAnimated || isVisible
            ? `opacity ${duration}ms ease-out ${delay}ms, transform ${duration}ms ease-out ${delay}ms`
            : "none",
      }}
    >
      {children}
    </div>
  );
}

interface ScrollRevealListProps {
  children: ReactNode[];
  animation?: AnimationType;
  staggerDelay?: number;
  duration?: number;
  threshold?: number;
  className?: string;
  itemClassName?: string;
  once?: boolean;
}

export function ScrollRevealList({
  children,
  animation = "fade-in-up",
  staggerDelay = 50,
  duration = 400,
  threshold = 0,
  className = "",
  itemClassName = "",
  once = true,
}: ScrollRevealListProps) {
  const [visibleItems, setVisibleItems] = useState<Set<number>>(new Set());
  const [animatedItems, setAnimatedItems] = useState<Set<number>>(new Set());
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Determine initial transform based on animation type
  const getInitialTransform = () => {
    switch (animation) {
      case "fade-in-up":
        return "translateY(20px)";
      case "fade-in-down":
        return "translateY(-20px)";
      case "fade-in-left":
        return "translateX(-20px)";
      case "fade-in-right":
        return "translateX(20px)";
      case "scale-in":
        return "scale(0.95)";
      default:
        return "none";
    }
  };

  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    const revealTimeouts: ReturnType<typeof setTimeout>[] = [];
    const revealScheduled = new Set<number>();

    itemRefs.current.forEach((element, index) => {
      if (!element) return;

      const reveal = () => {
        if (revealScheduled.has(index)) return;
        revealScheduled.add(index);
        const timeout = setTimeout(() => {
          setVisibleItems((prev) => new Set(prev).add(index));
          setAnimatedItems((prev) => new Set(prev).add(index));
        }, 10);
        revealTimeouts.push(timeout);
      };
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            reveal();
            if (once) {
              observer.unobserve(element);
            }
          } else if (!once) {
            revealScheduled.delete(index);
            setVisibleItems((prev) => {
              const next = new Set(prev);
              next.delete(index);
              return next;
            });
          }
        },
        {
          threshold,
          rootMargin: "0px",
        },
      );

      observer.observe(element);
      const bounds = element.getBoundingClientRect();
      if (bounds.bottom > 0 && bounds.top < window.innerHeight) {
        reveal();
        if (once) observer.unobserve(element);
      }
      observers.push(observer);
    });

    return () => {
      for (const observer of observers) {
        observer.disconnect();
      }
      for (const timeout of revealTimeouts) {
        clearTimeout(timeout);
      }
    };
  }, [threshold, once]);

  return (
    <div ref={containerRef} className={className}>
      {children.map((child, index) => {
        const isVisible = visibleItems.has(index);
        const hasAnimated = animatedItems.has(index);
        const key = `scroll-reveal-item-${index}`;
        return (
          <div
            key={key}
            ref={(el) => {
              itemRefs.current[index] = el;
            }}
            className={itemClassName}
            style={{
              opacity: isVisible ? 1 : 0,
              transform: isVisible ? "none" : getInitialTransform(),
              transition:
                hasAnimated || isVisible
                  ? `opacity ${duration}ms ease-out ${index * staggerDelay}ms, transform ${duration}ms ease-out ${index * staggerDelay}ms`
                  : "none",
            }}
          >
            {child}
          </div>
        );
      })}
    </div>
  );
}

export default ScrollReveal;
