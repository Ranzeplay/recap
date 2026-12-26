import type { ReactNode } from "react";
import { MusicPlaybackProvider } from "@/components/musicPlaybackContext";
import { getCollectionMeta } from "@/utils/filesystem";
import { resolveThemeSong } from "@/utils/resolve-theme-song";

export default async function YearLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ year: string }>;
}) {
  const { year } = await params;
  const collection = await getCollectionMeta(year);
  const song = await resolveThemeSong(collection?.themeSong);

  return (
    <MusicPlaybackProvider key={year} song={song}>
      {children}
    </MusicPlaybackProvider>
  );
}
