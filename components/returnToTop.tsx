"use client";

import { useEffect, useState } from "react";

export default function ReturnToTop({
  thresholdPercentage = 15,
  children,
  className = "",
  ariaLabel,
}: {
  thresholdPercentage?: number;
  children: React.ReactNode;
  className?: string;
  ariaLabel?: string;
}) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;
      const scrolledPercentage = (scrollTop / docHeight) * 100;

      setIsVisible(scrolledPercentage > thresholdPercentage);
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [thresholdPercentage]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!isVisible) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={scrollToTop}
      className={`${className} animate-fade-in-up btn-press`}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  );
}
