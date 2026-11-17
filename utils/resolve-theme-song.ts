import {
  parseThemeSong,
  parseThemeSongConfig,
  type ThemeSong,
} from "../models/themeSong.ts";

/** Called only by the article's Server Component, during static generation. */
export async function resolveThemeSong(
  value: unknown,
  fetchMetadata: typeof fetch = fetch,
): Promise<ThemeSong | null> {
  const config = parseThemeSongConfig(value);
  if (!config) return null;
  if (!config.neteaseId || (config.title && config.artist && config.coverUrl)) {
    return parseThemeSong(config);
  }

  try {
    const id = config.neteaseId;
    const response = await fetchMetadata(
      `https://music.163.com/api/song/detail/?id=${id}&ids=${encodeURIComponent(JSON.stringify([id]))}`,
      { cache: "force-cache", signal: AbortSignal.timeout(8000) },
    );
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    const track = Array.isArray(data?.songs)
      ? data.songs.find(
          (song: { id?: unknown } | null) => song && String(song.id) === id,
        )
      : undefined;
    const artists = Array.isArray(track?.artists)
      ? track.artists
          .map((artist: { name?: unknown } | null) =>
            typeof artist?.name === "string" ? artist.name.trim() : "",
          )
          .filter(Boolean)
          .join(" / ")
      : undefined;
    const resolved = parseThemeSong({
      ...config,
      title: config.title ?? track?.name,
      artist: config.artist ?? artists,
      coverUrl:
        config.coverUrl ??
        (typeof track?.album?.picUrl === "string"
          ? track.album.picUrl.replace(/^http:/, "https:")
          : undefined),
    });
    if (!resolved) throw new Error("Song metadata is missing or incomplete");
    return resolved;
  } catch (error) {
    console.warn(
      `[themeSong] Could not fetch NetEase song ${config.neteaseId}; using manual metadata if available.`,
      error instanceof Error ? error.message : "Invalid response",
    );
    return parseThemeSong(config);
  }
}
