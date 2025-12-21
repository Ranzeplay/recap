"use client";

import { FolderGit2 } from "lucide-react";
import { Inter, Noto_Sans_SC } from "next/font/google";
import Link from "next/link";
import { createContext, useContext, useEffect, useState } from "react";
import {
  ScrollDirection,
  useScrollingDirection,
} from "@/hooks/useScrollDirection";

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

export const Navbar = () => {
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
      title.trim() === ""
        ? "Ranzeplay's Recap"
        : `${title} - Ranzeplay's Recap`;
  }, [title]);

  return (
    <header className="items-center justify-center w-full fixed top-0 z-50 border-b border-b-stone-200/70">
      <div className="h-14 w-full backdrop-blur-md bg-neutral-50/30">
        <div className="flex flex-row items-center justify-between mx-auto w-full h-full px-6">
          <div className="flex grow items-center gap-x-5 w-full translate-y-0.5 text-sm">
            <Link
              href="/"
              className="font-semibold font-serif text-xl text-black mr-4"
            >
              Recap
            </Link>

            {showTitle ? (
              <span
                className={`ml-4 transition-opacity duration-300 ease-in-out ${titleShownOnce ? "opacity-100" : "opacity-0"} ${notoSans.className} text-lg font-medium`}
              >
                {title}
              </span>
            ) : (
              <div
                className={`flex grow items-center gap-x-5 ${inter.className}`}
              >
                <Link
                  href="/timeline"
                  className="hover:underline text-neutral-600 hover:text-neutral-900 transition-all"
                >
                  Timeline
                </Link>
                <Link
                  href="/collections"
                  className="hover:underline text-neutral-600 hover:text-neutral-900 transition-all"
                >
                  Collections
                </Link>
              </div>
            )}
          </div>
          <div className="flex items-center gap-x-5 translate-y-0.5">
            <Link
              href="https://github.com/Ranzeplay/recap"
              className="text-neutral-500 hover:text-neutral-900 transition-all"
              target="_blank"
            >
              <FolderGit2 size={20} />
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
