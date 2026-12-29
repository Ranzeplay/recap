"use client";

import { createContext, useState } from "react";

export const NavbarMusicContext = createContext<{
  available: boolean;
  setAvailable: (available: boolean) => void;
  slot: HTMLDivElement | null;
  setSlot: (slot: HTMLDivElement | null) => void;
  desktopAvailable: boolean;
  setDesktopAvailable: (available: boolean) => void;
  desktopSlot: HTMLDivElement | null;
  setDesktopSlot: (slot: HTMLDivElement | null) => void;
}>({
  available: false,
  setAvailable: () => {},
  slot: null,
  setSlot: () => {},
  desktopAvailable: false,
  setDesktopAvailable: () => {},
  desktopSlot: null,
  setDesktopSlot: () => {},
});

export function NavbarMusicProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [available, setAvailable] = useState(false);
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);
  const [desktopAvailable, setDesktopAvailable] = useState(false);
  const [desktopSlot, setDesktopSlot] = useState<HTMLDivElement | null>(null);
  return (
    <NavbarMusicContext.Provider
      value={{
        available,
        setAvailable,
        slot,
        setSlot,
        desktopAvailable,
        setDesktopAvailable,
        desktopSlot,
        setDesktopSlot,
      }}
    >
      {children}
    </NavbarMusicContext.Provider>
  );
}
