"use client";

import { useEffect, useState } from "react";

export default function ReturnToTop({
  thresholdPercentage = 15,
  children,
  className = "",
}: {
  thresholdPercentage?: number;
  children: React.ReactNode;
  className?: string;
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
    <button type="button" onClick={scrollToTop} className={className}>
      {children}
    </button>
  );
}
