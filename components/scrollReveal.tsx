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
  threshold = 0.1,
  className = "",
  once = true,
}: ScrollRevealProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [hasAnimated, setHasAnimated] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // Small delay to ensure initial hidden state is rendered
          setTimeout(() => {
            setIsVisible(true);
            setHasAnimated(true);
          }, 10);
          if (once) {
            observer.unobserve(element);
          }
        } else if (!once) {
          setIsVisible(false);
        }
      },
      {
        threshold,
        rootMargin: "0px 0px -50px 0px",
      },
    );

    observer.observe(element);

    return () => {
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
  threshold = 0.1,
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

    itemRefs.current.forEach((element, index) => {
      if (!element) return;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setTimeout(() => {
              setVisibleItems((prev) => new Set(prev).add(index));
              setAnimatedItems((prev) => new Set(prev).add(index));
            }, 10);
            if (once) {
              observer.unobserve(element);
            }
          } else if (!once) {
            setVisibleItems((prev) => {
              const next = new Set(prev);
              next.delete(index);
              return next;
            });
          }
        },
        {
          threshold,
          rootMargin: "0px 0px -30px 0px",
        },
      );

      observer.observe(element);
      observers.push(observer);
    });

    return () => {
      for (const observer of observers) {
        observer.disconnect();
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
