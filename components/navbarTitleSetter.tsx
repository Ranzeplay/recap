"use client";

import { useContext, useEffect } from "react";
import { NavBarContext } from "./navbar";

export interface NavbarTitleSetterProps {
  title: string;
}

export default function NavbarTitleSetter({ title }: NavbarTitleSetterProps) {
  const { setTitle } = useContext(NavBarContext);

  useEffect(() => {
    setTitle(title);
    return () => setTitle("");
  }, [title, setTitle]);

  return null;
}
