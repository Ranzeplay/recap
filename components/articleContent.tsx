"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

interface ArticleContentProps {
  children: ReactNode;
  className?: string;
}

export function ArticleContent({
  children,
  className = "",
}: ArticleContentProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [hasAnimated, setHasAnimated] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            setIsVisible(true);
            setHasAnimated(true);
          }, 10);
          observer.unobserve(element);
        }
      },
      {
        threshold: 0.01,
        rootMargin: "0px 0px 0px 0px",
      },
    );

    observer.observe(element);

    return () => {
      observer.unobserve(element);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? "translateY(0)" : "translateY(30px)",
        transition:
          hasAnimated || isVisible
            ? "opacity 0.8s ease-out, transform 0.8s ease-out"
            : "none",
      }}
    >
      {children}
    </div>
  );
}

export default ArticleContent;
