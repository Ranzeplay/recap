"use client";

import {
  Button,
  Menu,
  MenuButton,
  MenuItem,
  MenuItems,
  Popover,
  PopoverButton,
  PopoverPanel,
} from "@headlessui/react";
import {
  CheckIcon,
  Languages,
  MailPen,
  MenuIcon,
  Moon,
  Music2,
  Sun,
  SunMoon,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createContext,
  type TouchEventHandler,
  useContext,
  useEffect,
  useState,
} from "react";
import { inter } from "@/app/fonts/latin";
import { notoSans } from "@/app/fonts/sans";
import {
  ScrollDirection,
  useScrollingDirection,
} from "@/hooks/useScrollDirection";
import { trackEvent } from "@/lib/analytics";
import type { Locale } from "@/lib/i18n/config";
import { buildLocalePath } from "@/lib/i18n/routing";
import { NavbarMusicContext, NavbarMusicProvider } from "./navbarMusicContext";
import { type Theme, useTheme } from "./theme-provider";

const navbarActionClassName =
  "inline-flex shrink-0 items-center justify-center gap-2 px-3 py-2 text-sm text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 transition-all rounded hover:bg-neutral-100/50 dark:hover:bg-neutral-800/50";

export interface NavBarTitleProps {
  title: string;
  setTitle: (title: string) => void;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
  collection?: string;
  setCollection?: (collection: string, href?: string) => void;
  collectionHref?: string;
}

export const NavBarContext = createContext<NavBarTitleProps>({
  title: "",
  setTitle: () => {},
  setCollection: () => {},
});

export const NavbarProvider = ({ children }: { children: React.ReactNode }) => {
  const [title, setTitle] = useState("");
  const [collection, setCollection] = useState<string | undefined>();
  const [collectionHref, setCollectionHref] = useState<string | undefined>();

  const handleSetCollection = (collectionName: string, href?: string) => {
    setCollection(collectionName);
    setCollectionHref(href);
  };

  return (
    <NavBarContext.Provider
      value={{
        title,
        setTitle,
        collection,
        setCollection: handleSetCollection,
        collectionHref,
      }}
    >
      <NavbarMusicProvider>{children}</NavbarMusicProvider>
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
    openMusic: string;
    closeMusic: string;
    email: string;
    language: string;
    theme: string;
    themeLight: string;
    themeDark: string;
    themeSystem: string;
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
  const [musicOpen, setMusicOpen] = useState(false);
  const {
    available: musicAvailable,
    setSlot,
    desktopAvailable,
    setDesktopSlot,
  } = useContext(NavbarMusicContext);
  const showMusicButton = musicAvailable && scrollY > 96;
  const showMusic = showMusicButton && musicOpen;

  useEffect(() => {
    if (!musicAvailable) setMusicOpen(false);
  }, [musicAvailable]);

  const { title, collection, collectionHref } = useContext(NavBarContext);

  useEffect(() => {
    const onScroll = () => {
      setScrollY(window.scrollY);
    };
    onScroll();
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
    } else {
      setShowTitle(false);
    }
  }, [scrollY, scrollDirection, title]);

  useEffect(() => {
    document.title =
      title.trim() === "" ? siteTitle : `${title} - ${siteTitle}`;
  }, [title, siteTitle]);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const homeHref = buildLocalePath(locale);
  const timelineHref = buildLocalePath(locale, "timeline");
  const collectionsHref = buildLocalePath(locale, "collections");

  return (
    <header className="items-center justify-center w-full fixed top-0 z-200 border-b border-b-stone-200/70 dark:border-b-neutral-700/70 safe-area-inset-top">
      <div className="h-12 sm:h-14 w-full backdrop-blur-md bg-neutral-100/60 dark:bg-neutral-900/60">
        <div className="flex flex-row items-center justify-between mx-auto w-full h-full px-3 sm:px-4 md:px-6">
          <div className="flex grow items-center md:gap-x-5 w-full min-w-0 translate-y-0.5 text-sm">
            <Link
              href={homeHref}
              className={`font-semibold font-serif text-xl text-black dark:text-neutral-100 mr-4 transition-transform duration-200 hover:scale-105 ${showMusic ? "max-lg:hidden" : ""}`}
            >
              {brandShort}
            </Link>

            <div className="grid flex-1 min-w-0 items-center">
              <span
                title={title}
                aria-hidden={showMusic}
                className={`col-start-1 row-start-1 truncate text-sm font-medium lg:hidden transition-opacity duration-200 motion-reduce:transition-none ${notoSans.className} ${showMusic ? "opacity-0 pointer-events-none" : "opacity-100"}`}
              >
                {title}
              </span>
              <div
                id="navbar-music"
                ref={setSlot}
                inert={!showMusic}
                aria-hidden={!showMusic}
                className={`col-start-1 row-start-1 min-w-0 lg:hidden transition-opacity duration-200 motion-reduce:transition-none ${showMusic ? "opacity-100" : "opacity-0 pointer-events-none"}`}
              />
              <span
                title={title}
                aria-hidden={!showTitle}
                className={`max-lg:hidden col-start-1 row-start-1 transition-opacity duration-300 ease-in-out motion-reduce:transition-none truncate min-w-0 ${showTitle ? "opacity-100" : "opacity-0 pointer-events-none"} ${notoSans.className} text-base sm:text-lg font-medium`}
              >
                {title}
              </span>
              <div
                inert={showTitle}
                aria-hidden={showTitle}
                className={`col-start-1 row-start-1 flex min-w-0 items-center gap-x-5 max-lg:hidden transition-opacity duration-300 ease-in-out motion-reduce:transition-none ${showTitle ? "opacity-0 pointer-events-none" : "opacity-100"} ${inter.className}`}
              >
                <Link
                  href={collectionsHref}
                  className="link-underline text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 transition-colors"
                >
                  {labels.collections}
                </Link>
                {collection && collectionHref && (
                  <Link
                    href={collectionHref}
                    className="link-underline text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 transition-colors"
                  >
                    {collection}
                  </Link>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-x-1 translate-y-0.5">
            {desktopAvailable && (
              <Popover className="relative max-lg:hidden">
                {({ open }) => (
                  <>
                    <PopoverButton
                      className={navbarActionClassName}
                      aria-label={open ? labels.closeMusic : labels.openMusic}
                      title={open ? labels.closeMusic : labels.openMusic}
                    >
                      <Music2 size={20} aria-hidden="true" />
                    </PopoverButton>
                    <PopoverPanel
                      static
                      hidden={!open}
                      className="absolute right-0 top-full z-210 mt-2 w-80 rounded-md bg-white p-4 shadow-lg ring-1 ring-black/5 dark:bg-neutral-800 dark:ring-white/10"
                    >
                      <div ref={setDesktopSlot} />
                    </PopoverPanel>
                  </>
                )}
              </Popover>
            )}
            {musicAvailable && (
              <div
                inert={!showMusicButton}
                aria-hidden={!showMusicButton}
                className={`grid lg:hidden transition-[grid-template-columns,opacity] duration-200 ease-in-out motion-reduce:transition-none ${showMusicButton ? "grid-cols-[1fr] opacity-100" : "grid-cols-[0fr] opacity-0 pointer-events-none"}`}
              >
                <div className="min-w-0 overflow-hidden">
                  <button
                    type="button"
                    className="lg:hidden inline-flex size-11 shrink-0 cursor-pointer items-center justify-center text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
                    aria-label={
                      showMusic ? labels.closeMusic : labels.openMusic
                    }
                    title={showMusic ? labels.closeMusic : labels.openMusic}
                    aria-expanded={showMusic}
                    aria-controls="navbar-music"
                    onClick={() => setMusicOpen(!musicOpen)}
                  >
                    {showMusic ? <X size={20} /> : <Music2 size={20} />}
                  </button>
                </div>
              </div>
            )}
            <MailLink labels={labels} className="max-md:hidden" />
            <LanguageMenu
              locale={locale}
              labels={labels}
              className="max-md:hidden"
            />
            <ThemeMenu labels={labels} className="max-md:hidden" />
            <button
              type="button"
              className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 transition-colors md:hidden"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={labels.openMenu}
            >
              <MenuIcon size={22} className="sm:w-6 sm:h-6" />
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
        collection={collection}
        collectionHref={collectionHref}
        locale={locale}
      />
    </header>
  );
};

function MobileNavbar({
  isOpen,
  setIsOpen,
  labels,
  homeHref,
  collectionsHref,
  collection,
  collectionHref,
  locale,
}: {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  labels: NavbarProps["labels"];
  homeHref: string;
  timelineHref: string;
  collectionsHref: string;
  collection?: string;
  collectionHref?: string;
  locale: Locale;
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
        className={`fixed inset-0 bg-white/50 dark:bg-black/50 backdrop-blur z-40 transition-all duration-300 ${
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setIsOpen(false)}
        aria-hidden="true"
      />

      {/* Drawer navigation */}
      <div
        className={`fixed top-0 right-0 bottom-0 w-70 sm:w-87.5 bg-white/70 dark:bg-neutral-900/80 backdrop-blur-2xl border-l border-l-black/10 dark:border-l-white/10 z-50 shadow-xl ${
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
        <div className="flex flex-col h-full">
          <div className="flex flex-row-reverse justify-between p-4 items-center">
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 transition-transform duration-200 hover:rotate-90"
              aria-label={labels.closeMenu}
              type="button"
            >
              <X size={24} />
            </button>
          </div>
          <div className="p-6 space-y-4 overflow-y-auto flex-1 flex flex-col gap-y-4">
            <Link
              href={homeHref}
              className="link-underline text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 transition-all animate-fade-in-left opacity-0"
              style={{ animationDelay: "100ms" }}
              onClick={() => setIsOpen(false)}
            >
              {labels.home}
            </Link>
            <Link
              href={collectionsHref}
              className="link-underline text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 transition-all animate-fade-in-left opacity-0"
              style={{ animationDelay: "150ms" }}
              onClick={() => setIsOpen(false)}
            >
              {labels.collections}
            </Link>
            {collection && collectionHref && (
              <Link
                href={collectionHref}
                className="link-underline text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 transition-all animate-fade-in-left opacity-0"
                style={{ animationDelay: "200ms" }}
                onClick={() => setIsOpen(false)}
              >
                {collection}
              </Link>
            )}
          </div>
          <div className="p-4 flex items-center justify-end gap-x-1">
            <MailLink labels={labels} onClick={() => setIsOpen(false)} />
            <LanguageMenu locale={locale} labels={labels} />
            <ThemeMenu labels={labels} />
          </div>
        </div>
      </div>
    </>
  );
}

export default Navbar;

function MailLink({
  labels,
  className = "",
  onClick,
}: {
  labels: NavbarProps["labels"];
  className?: string;
  onClick?: () => void;
}) {
  const emailAddress = process.env.NEXT_PUBLIC_EMAIL_ADDRESS?.trim();
  if (!emailAddress) return null;

  return (
    <a
      href={`mailto:${emailAddress}`}
      aria-label={labels.email}
      title={labels.email}
      className={`${navbarActionClassName} ${className}`}
      onClick={onClick}
    >
      <MailPen size={20} aria-hidden="true" />
    </a>
  );
}

function ThemeMenu({
  labels,
  className,
}: {
  labels: NavbarProps["labels"];
  className?: string;
}) {
  const { theme, setTheme } = useTheme();
  const themes: Array<{ value: Theme; label: string; Icon: typeof Sun }> = [
    { value: "light", label: labels.themeLight, Icon: Sun },
    { value: "dark", label: labels.themeDark, Icon: Moon },
    { value: "system", label: labels.themeSystem, Icon: SunMoon },
  ];

  return (
    <Menu
      as="div"
      className={`relative inline-block text-left ${className ?? ""}`}
    >
      <MenuButton aria-label={labels.theme} className={navbarActionClassName}>
        {theme === "dark" ? (
          <Moon size={20} />
        ) : theme === "light" ? (
          <Sun size={20} />
        ) : (
          <SunMoon size={20} />
        )}
      </MenuButton>
      <MenuItems
        anchor="bottom end"
        className="absolute right-0 z-210 mt-2 w-40 origin-top-right rounded-md bg-white dark:bg-neutral-800 shadow-lg ring-1 ring-black/5 dark:ring-white/10 focus:outline-none transition duration-150 ease-out data-closed:scale-95 data-closed:opacity-0"
        transition
      >
        {themes.map(({ value, label, Icon }) => (
          <MenuItem key={value}>
            <Button
              onClick={() => {
                if (theme !== value)
                  trackEvent("theme_change", { theme: value });
                setTheme(value);
              }}
              className={`w-full text-left px-4 py-2 text-sm flex items-center justify-between transition-all ${
                theme === value
                  ? "bg-neutral-100 dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 font-semibold"
                  : "text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-700"
              }`}
            >
              <span className="flex items-center gap-2">
                <Icon size={16} />
                {label}
              </span>
              {theme === value && <CheckIcon size={16} />}
            </Button>
          </MenuItem>
        ))}
      </MenuItems>
    </Menu>
  );
}

function LanguageMenu({
  locale,
  labels,
  className,
}: {
  locale: Locale;
  labels: NavbarProps["labels"];
  className?: string;
}) {
  const router = useRouter();
  const languages: Array<{ code: Locale; name: string }> = [
    { code: "en-us", name: "English" },
    { code: "zh-cn", name: "中文" },
  ];

  const handleLanguageChange = (newLocale: Locale) => {
    if (newLocale !== locale)
      trackEvent("language_change", { language: newLocale });
    const currentPath = window.location.pathname;
    const pathSegments = currentPath.split("/").filter(Boolean);

    // Replace the first segment (current locale) with new locale
    if (
      pathSegments.length > 0 &&
      ["en-us", "zh-cn"].includes(pathSegments[0])
    ) {
      pathSegments[0] = newLocale;
    } else {
      pathSegments.unshift(newLocale);
    }

    router.push(`/${pathSegments.join("/")}`);
  };

  return (
    <Menu
      as="div"
      className={`relative inline-block text-left ${className ?? ""}`}
    >
      <MenuButton
        aria-label={labels.language}
        className={navbarActionClassName}
      >
        <Languages size={20} />
      </MenuButton>

      <MenuItems
        anchor="bottom end"
        className="absolute right-0 z-210 mt-2 w-40 origin-top-right rounded-md bg-white dark:bg-neutral-800 shadow-lg ring-1 ring-black/5 dark:ring-white/10 focus:outline-none transition duration-150 ease-out data-closed:scale-95 data-closed:opacity-0"
        transition
      >
        {languages.map((lang) => (
          <MenuItem key={lang.code}>
            <Button
              onClick={() => handleLanguageChange(lang.code)}
              className={`w-full text-left px-4 py-2 text-sm flex items-center justify-between transition-all ${
                locale === lang.code
                  ? "bg-neutral-100 dark:bg-neutral-700 text-neutral-900 dark:text-neutral-100 font-semibold"
                  : "text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-700"
              }`}
            >
              {lang.name}
              {locale === lang.code && <CheckIcon size={16} />}
            </Button>
          </MenuItem>
        ))}
      </MenuItems>
    </Menu>
  );
}
