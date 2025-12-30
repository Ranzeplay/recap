"use client";

import { useContext, useEffect } from "react";
import { NavBarContext } from "./navbar";

export interface NavbarTitleSetterProps {
  title: string;
  collection?: string;
  collectionHref?: string;
}

export default function NavbarTitleSetter({
  title,
  collection,
  collectionHref,
}: NavbarTitleSetterProps) {
  const { setTitle, setCollection } = useContext(NavBarContext);

  useEffect(() => {
    setTitle(title);
    return () => setTitle("");
  }, [title, setTitle]);

  useEffect(() => {
    if (collection && setCollection) {
      setCollection(collection, collectionHref);
      return () => setCollection("");
    }
  }, [collection, collectionHref, setCollection]);

  return null;
}
