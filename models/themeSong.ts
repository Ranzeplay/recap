export interface ThemeSongConfig {
  title?: string;
  artist?: string;
  neteaseId?: string;
  audioUrl?: string;
  coverUrl?: string;
}

export interface ThemeSong extends ThemeSongConfig {
  title: string;
  artist: string;
}

function isMediaUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export function parseThemeSongConfig(value: unknown): ThemeSongConfig | null {
  if (!value || typeof value !== "object") return null;
  const song = value as Record<string, unknown>;
  const neteaseId =
    typeof song.neteaseId === "string" && /^\d+$/.test(song.neteaseId)
      ? song.neteaseId
      : undefined;
  const audioUrl = isMediaUrl(song.audioUrl) ? song.audioUrl : undefined;
  if (!neteaseId && !audioUrl) return null;
  return {
    title:
      typeof song.title === "string"
        ? song.title.trim() || undefined
        : undefined,
    artist:
      typeof song.artist === "string"
        ? song.artist.trim() || undefined
        : undefined,
    neteaseId,
    audioUrl,
    coverUrl: isMediaUrl(song.coverUrl) ? song.coverUrl : undefined,
  };
}

export function parseThemeSong(value: unknown): ThemeSong | null {
  const song = parseThemeSongConfig(value);
  return song?.title && song.artist
    ? { ...song, title: song.title, artist: song.artist }
    : null;
}

export function themeSongAudioUrl(song: ThemeSong): string {
  return (
    song.audioUrl ??
    `https://music.163.com/song/media/outer/url?id=${song.neteaseId}.mp3`
  );
}
