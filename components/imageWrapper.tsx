/** biome-ignore-all lint/performance/noImgElement: we use img element for custom zoom functionality */

"use client";

import { Download, X } from "lucide-react";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { notoSans } from "@/app/fonts/sans";
import { trackEvent } from "@/lib/analytics";

type ImageWrapperProps = {
  "data-preview-src"?: string;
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
  "data-preview-src": previewSrc,
  alt = "",
  className,
  style,
  width,
  height,
  onLoad,
  onError,
  loading = "lazy",
  decoding = "async",
  ...imageProps
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [scale, setScale] = useState(1);
  const imgRef = useRef<HTMLImageElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inlineImgRef = useRef<HTMLImageElement>(null);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [imageState, setImageState] = useState<{
    src: string;
    status: "loaded" | "error";
  } | null>(null);
  const isLoading = imageState?.src !== src;
  const isLoaded = imageState?.src === src && imageState.status === "loaded";

  useEffect(() => {
    if (!isFullscreen || !isLoaded) return;
    const dialog = dialogRef.current;
    const image = imgRef.current;
    if (!dialog || !image) return;

    // The modal top layer is unaffected by article transforms or stacking contexts.
    dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const trigger = triggerRef.current;
    const handleZoom = (event: WheelEvent) => {
      event.preventDefault();
      setScale((current) =>
        Math.min(
          Math.max(current - (event.deltaY * SCALE_STEP) / 100, MIN_SCALE),
          MAX_SCALE,
        ),
      );
    };
    // React wheel listeners are passive; use a native listener to prevent page scrolling.
    image.addEventListener("wheel", handleZoom, { passive: false });
    return () => {
      image.removeEventListener("wheel", handleZoom);
      document.body.style.overflow = previousOverflow;
      dialog.close();
      trigger?.focus({ preventScroll: true });
    };
  }, [isFullscreen, isLoaded]);

  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    // A cached image may finish before hydration attaches the load handler.
    const image = inlineImgRef.current;
    if (image?.complete) {
      setImageState({
        src,
        status: image.naturalWidth > 0 ? "loaded" : "error",
      });
    }
  }, [src]);

  const handleImageClick = () => {
    if (!isLoaded) return;
    trackEvent("image_view");
    setIsClosing(false);
    setIsFullscreen(true);
    setScale(1);
  };

  const handleOverlayClick = () => {
    if (isClosing) return;
    setIsClosing(true);
    setScale(1);
    closeTimeoutRef.current = setTimeout(() => {
      setIsFullscreen(false);
      setIsClosing(false);
    }, 300);
  };

  return (
    <>
      <span className="not-prose flex flex-col items-center self-center w-full max-w-[60%] mx-auto indent-0 gap-y-1.5 sm:gap-y-2 my-4 sm:my-6">
        <button
          ref={triggerRef}
          type="button"
          disabled={!isLoaded}
          onClick={handleImageClick}
          aria-label={
            alt ? `View image fullscreen: ${alt}` : "View image fullscreen"
          }
          className="relative flex justify-center max-w-full overflow-hidden rounded-md sm:rounded-lg p-0 border-0 bg-transparent disabled:cursor-default enabled:cursor-zoom-in"
          style={{ width, minHeight: isLoading && !height ? 160 : undefined }}
          aria-busy={isLoading}
        >
          {isLoading && (
            <span
              aria-hidden="true"
              className="image-skeleton absolute inset-0 pointer-events-none"
            />
          )}
          <img
            {...imageProps}
            ref={inlineImgRef}
            src={src}
            loading={loading}
            decoding={decoding}
            alt={alt}
            width={width}
            height={height}
            className={`relative object-contain hover:shadow-md rounded-md sm:rounded-lg max-w-full max-h-[50vh] ${className ?? ""}`}
            style={{
              display: "block",
              width: "auto",
              height: "auto",
              ...style,
            }}
            onLoad={(event) => {
              setImageState({ src, status: "loaded" });
              onLoad?.(event);
            }}
            onError={(event) => {
              setImageState({ src, status: "error" });
              onError?.(event);
            }}
          />
        </button>
        {alt && (
          <span
            className={`text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 font-sans text-center w-full max-w-full break-words px-2 ${notoSans.className}`}
          >
            {alt}
          </span>
        )}
      </span>
      {isFullscreen &&
        isLoaded &&
        createPortal(
          <dialog
            ref={dialogRef}
            aria-label={alt || "Fullscreen image"}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                handleOverlayClick();
              }
            }}
            onCancel={(event) => {
              event.preventDefault();
              handleOverlayClick();
            }}
            onClick={(event) => {
              if (event.target === event.currentTarget) handleOverlayClick();
            }}
            className={`fixed inset-0 m-0 w-screen h-dvh max-w-none max-h-none border-0 bg-black/40 sm:bg-black/30 backdrop-blur-xl open:flex items-center justify-center overflow-hidden cursor-zoom-out p-4 sm:p-8 backdrop:bg-transparent transition-opacity duration-300 ease-out ${isClosing ? "opacity-0" : "opacity-100 animate-fade-in"}`}
          >
            <div className="fixed top-4 right-4 sm:top-6 sm:right-6 z-10 flex gap-2">
              <a
                href={src}
                download
                aria-label="Download original image"
                title="Download original image"
                className="rounded-full bg-black/50 text-white w-11 h-11 inline-flex items-center justify-center cursor-pointer hover:bg-black/70 dark:bg-neutral-900/80 dark:text-neutral-100 dark:hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-white dark:focus-visible:outline-neutral-100"
              >
                <Download size={24} aria-hidden="true" />
              </a>
              <button
                type="button"
                aria-label="Close fullscreen image (Escape)"
                title="Close fullscreen image (Escape)"
                onClick={handleOverlayClick}
                className="rounded-full bg-black/50 text-white w-11 h-11 inline-flex items-center justify-center cursor-pointer hover:bg-black/70 dark:bg-neutral-900/80 dark:text-neutral-100 dark:hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-white dark:focus-visible:outline-neutral-100"
              >
                <X size={24} aria-hidden="true" />
              </button>
            </div>
            <img
              ref={imgRef}
              src={previewSrc || src}
              alt={alt}
              className={`max-w-[95vw] sm:max-w-[90vw] max-h-[85vh] sm:max-h-[90vh] shadow-2xl aspect-auto object-contain rounded-lg transition-opacity duration-300 ease-out ${isClosing ? "opacity-0" : "opacity-100 animate-scale-in"}`}
              style={{
                transform: `scale(${scale})`,
                transition: "transform 0.1s, opacity 0.3s ease-out",
                cursor: scale > 1 ? "grab" : "zoom-out",
              }}
              draggable={false}
            />
          </dialog>,
          document.body,
        )}
    </>
  );
};

export default ImageWrapper;
