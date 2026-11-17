"use client";

import { createContext, useState } from "react";

export const NavbarMusicContext = createContext<{
  available: boolean;
  setAvailable: (available: boolean) => void;
  slot: HTMLDivElement | null;
  setSlot: (slot: HTMLDivElement | null) => void;
}>({ available: false, setAvailable: () => {}, slot: null, setSlot: () => {} });

export function NavbarMusicProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [available, setAvailable] = useState(false);
  const [slot, setSlot] = useState<HTMLDivElement | null>(null);
  return (
    <NavbarMusicContext.Provider
      value={{ available, setAvailable, slot, setSlot }}
    >
      {children}
    </NavbarMusicContext.Provider>
  );
}
