"use client";

import { FolderGit2, MenuIcon, X } from "lucide-react";
import { Inter, Noto_Sans_SC } from "next/font/google";
import Link from "next/link";
import {
  createContext,
  type TouchEventHandler,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  ScrollDirection,
  useScrollingDirection,
} from "@/hooks/useScrollDirection";
import type { Locale } from "@/lib/i18n/config";
import { buildLocalePath } from "@/lib/i18n/routing";

const inter = Inter({
  subsets: ["latin"],
});

const notoSans = Noto_Sans_SC({
  weight: ["400"],
  subsets: ["latin"],
  display: "swap",
});

export interface NavBarTitleProps {
  title: string;
  setTitle: (title: string) => void;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
}

export const NavBarContext = createContext<NavBarTitleProps>({
  title: "",
  setTitle: () => {},
});

export const NavbarProvider = ({ children }: { children: React.ReactNode }) => {
  const [title, setTitle] = useState("");

  return (
    <NavBarContext.Provider value={{ title, setTitle }}>
      {children}
    </NavBarContext.Provider>
  );
};

interface NavbarProps {
  locale: Locale;
  siteTitle: string;
  brandShort: string;
  labels: {
    home: string;
    timeline: string;
    collections: string;
    openMenu: string;
    closeMenu: string;
  };
}

export const Navbar = ({
  locale,
  siteTitle,
  brandShort,
  labels,
}: NavbarProps) => {
  const [scrollY, setScrollY] = useState(0);
  const scrollDirection = useScrollingDirection({ threshold: 10 });
  const [showTitle, setShowTitle] = useState(false);
  const [titleShownOnce, setTitleShownOnce] = useState(false);

  const { title } = useContext(NavBarContext);

  useEffect(() => {
    const onScroll = () => {
      setScrollY(window.scrollY);
    };
    window.addEventListener("scroll", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    if (
      scrollY > window.innerHeight * 0.3 &&
      scrollDirection !== ScrollDirection.UP &&
      title.trim() !== ""
    ) {
      setShowTitle(true);
      if (!titleShownOnce) {
        setTitleShownOnce(true);
      }
    } else {
      setShowTitle(false);
    }
  }, [scrollY, scrollDirection, title, titleShownOnce]);

  useEffect(() => {
    document.title =
      title.trim() === "" ? siteTitle : `${title} - ${siteTitle}`;
  }, [title, siteTitle]);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const homeHref = buildLocalePath(locale);
  const timelineHref = buildLocalePath(locale, "timeline");
  const collectionsHref = buildLocalePath(locale, "collections");

  return (
    <header className="items-center justify-center w-full fixed top-0 z-50 border-b border-b-stone-200/70">
      <div className="h-14 w-full backdrop-blur-md bg-neutral-100/60">
        <div className="flex flex-row items-center justify-between mx-auto w-full h-full px-4 md:px-6">
          <div className="flex grow items-center md:gap-x-5 w-full translate-y-0.5 text-sm">
            <Link
              href={homeHref}
              className="font-semibold font-serif text-xl text-black mr-4"
            >
              {brandShort}
            </Link>

            {showTitle ? (
              <span
                title={title}
                className={`transition-opacity duration-300 ease-in-out truncate flex-1 min-w-0 ${titleShownOnce ? "opacity-100" : "opacity-0"} ${notoSans.className} text-lg font-medium`}
              >
                {title}
              </span>
            ) : (
              <div
                className={`flex grow items-center gap-x-5 max-md:hidden ${inter.className}`}
              >
                <Link
                  href={timelineHref}
                  className="hover:underline text-neutral-600 hover:text-neutral-900 transition-all"
                >
                  {labels.timeline}
                </Link>
                <Link
                  href={collectionsHref}
                  className="hover:underline text-neutral-600 hover:text-neutral-900 transition-all"
                >
                  {labels.collections}
                </Link>
              </div>
            )}
          </div>
          <div className="flex items-center gap-x-5 translate-y-0.5">
            <Link
              href="https://github.com/Ranzeplay/recap"
              className="text-neutral-500 hover:text-neutral-900 transition-all max-md:hidden"
              target="_blank"
            >
              <FolderGit2 size={20} />
            </Link>
            <button
              type="button"
              className="max-md:flex text-neutral-500 hover:text-neutral-900 transition-all p-2 md:hidden"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={labels.openMenu}
            >
              <MenuIcon size={24} />
            </button>
          </div>
        </div>
      </div>

      <MobileNavbar
        isOpen={mobileMenuOpen}
        setIsOpen={setMobileMenuOpen}
        labels={labels}
        homeHref={homeHref}
        timelineHref={timelineHref}
        collectionsHref={collectionsHref}
      />
    </header>
  );
};

function MobileNavbar({
  isOpen,
  setIsOpen,
  labels,
  homeHref,
  timelineHref,
  collectionsHref,
}: {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  labels: NavbarProps["labels"];
  homeHref: string;
  timelineHref: string;
  collectionsHref: string;
}) {
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const [swipeOffset, setSwipeOffset] = useState(0);
  const [isSwipeActive, setIsSwipeActive] = useState(false);

  const minSwipeDistance = 50;

  const onTouchStart: TouchEventHandler<HTMLDivElement> = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
    setIsSwipeActive(true);
  };

  const onTouchMove: TouchEventHandler<HTMLDivElement> = (e) => {
    const currentX = e.targetTouches[0].clientX;
    setTouchEnd(currentX);

    if (touchStart && isSwipeActive) {
      const distance = currentX - touchStart;
      // Only allow rightward swipe (positive distance)
      const offset = Math.max(0, distance);
      setSwipeOffset(offset);
    }
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) {
      setSwipeOffset(0);
      setIsSwipeActive(false);
      return;
    }

    const distance = touchEnd - touchStart;
    const isRightSwipe = distance > minSwipeDistance;

    if (isRightSwipe) {
      setIsOpen(false);
    }

    setSwipeOffset(0);
    setIsSwipeActive(false);
  };

  return (
    <>
      {/* Backdrop overlay */}
      <div
        className={`fixed inset-0 bg-white/50 backdrop-blur z-40 transition-all duration-300 ${
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setIsOpen(false)}
        aria-hidden="true"
      />

      {/* Drawer navigation */}
      <div
        className={`fixed top-0 right-0 bottom-0 w-70 sm:w-87.5 bg-white/70 backdrop-blur-2xl border-l border-l-black/10 z-50 shadow-xl ${
          isSwipeActive ? "" : "transition-transform duration-300 ease-in-out"
        } transform ${isOpen ? "translate-x-0" : "translate-x-full"}`}
        style={{
          transform:
            isOpen && isSwipeActive
              ? `translateX(${swipeOffset}px)`
              : isOpen
                ? "translateX(0)"
                : "translateX(100%)",
        }}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div className="flex flex-row-reverse justify-between p-4 items-center">
          <button
            onClick={() => setIsOpen(false)}
            className="p-2"
            aria-label={labels.closeMenu}
            type="button"
          >
            <X size={24} />
          </button>
        </div>
        <div className="p-6 space-y-4 overflow-y-auto max-h-[calc(100vh-70px)] underline flex flex-col gap-y-4">
          <Link
            href={homeHref}
            className="hover:underline text-neutral-600 hover:text-neutral-900 transition-all"
            onClick={() => setIsOpen(false)}
          >
            {labels.home}
          </Link>
          <Link
            href={timelineHref}
            className="hover:underline text-neutral-600 hover:text-neutral-900 transition-all"
            onClick={() => setIsOpen(false)}
          >
            {labels.timeline}
          </Link>
          <Link
            href={collectionsHref}
            className="hover:underline text-neutral-600 hover:text-neutral-900 transition-all"
            onClick={() => setIsOpen(false)}
          >
            {labels.collections}
          </Link>
        </div>
      </div>
    </>
  );
}

export default Navbar;
