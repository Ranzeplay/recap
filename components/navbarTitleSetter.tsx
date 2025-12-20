"use client";

import { useContext, useEffect } from "react";
import { NavBarContext } from "./navbar";

export interface NavbarTitleSetterProps {
  title: string;
}

export default function NavbarTitleSetter({ title }: NavbarTitleSetterProps) {
  const titleContext = useContext(NavBarContext);

  useEffect(() => {
    titleContext.title = title;
  }, [title, titleContext]);

  return null;
}
