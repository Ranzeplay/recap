/** biome-ignore-all lint/performance/noImgElement: we use img element for custom zoom functionality */
/** biome-ignore-all lint/a11y/useKeyWithClickEvents: we handle click events for accessibility */

"use client";

import type React from "react";
import { useRef, useState } from "react";

type ImageWrapperProps = {
  src?: string;
  alt?: string;
  className?: string;
  style?: React.CSSProperties;
} & React.ImgHTMLAttributes<HTMLImageElement>;

const MIN_SCALE = 1;
const MAX_SCALE = 5;
const SCALE_STEP = 0.1;

const ImageWrapper: React.FC<ImageWrapperProps> = ({
  src = "",
  alt = "",
  className,
  style,
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [scale, setScale] = useState(1);
  const imgRef = useRef<HTMLImageElement>(null);

  const handleImageClick = () => {
    setIsFullscreen(true);
    setScale(1);
  };

  const handleOverlayClick = () => {
    setIsFullscreen(false);
    setScale(1);
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    let newScale = scale - (e.deltaY * SCALE_STEP) / 100;
    newScale = Math.min(Math.max(newScale, MIN_SCALE), MAX_SCALE);
    setScale(newScale);
  };

  return (
    <>
      <img
        src={src}
        alt={alt}
        className={`cursor-pointer object-contain w-full ${className ?? ""}`}
        style={style}
        onClick={handleImageClick}
      />
      {isFullscreen && (
        <button
          type="button"
          onClick={handleOverlayClick}
          className="fixed inset-0 w-screen h-screen bg-black/30 bg-opacity-50 backdrop-blur-xl flex items-center justify-center z-9999 cursor-zoom-out transition-all animate-fade-in"
          style={{ animation: isFullscreen ? "fade-in 0.2s" : "fade-out 0.2s" }}
        >
          <img
            ref={imgRef}
            src={src}
            alt={alt}
            className="max-w-[90vw] max-h-[90vh] shadow-2xl animate-fade-in-fast aspect-auto object-contain"
            style={{
              transform: `scale(${scale})`,
              transition: "transform 0.1s",
              cursor: scale > 1 ? "grab" : "zoom-out",
            }}
            onWheel={handleWheel}
            onClick={(e) => e.stopPropagation()}
            draggable={false}
          />
        </button>
      )}
    </>
  );
};

export default ImageWrapper;
