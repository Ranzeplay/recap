"use client";

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { trackEvent } from "@/lib/analytics";
import { type ThemeSong, themeSongAudioUrl } from "@/models/themeSong";

interface MusicPlayback {
  song: ThemeSong | null;
  playing: boolean;
  loading: boolean;
  failed: boolean;
  current: number;
  duration: number;
  muted: boolean;
  togglePlayback: () => Promise<void>;
  seek: (seconds: number) => void;
  toggleMuted: () => void;
}

const MusicPlaybackContext = createContext<MusicPlayback | null>(null);

export function useMusicPlayback() {
  const playback = useContext(MusicPlaybackContext);
  if (!playback) throw new Error("MusicPlayer requires MusicPlaybackProvider");
  return playback;
}

/** Own the audio in the year layout so article navigation preserves playback. */
export function MusicPlaybackProvider({
  song,
  children,
}: {
  song: ThemeSong | null;
  children: ReactNode;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const playbackReported = useRef(false);
  const errorReported = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const media = audio.current;
    return () => media?.pause();
  }, []);

  function reportError() {
    if (!errorReported.current) {
      trackEvent("theme_song_error");
      errorReported.current = true;
    }
    setFailed(true);
    setLoading(false);
    setPlaying(false);
  }

  async function togglePlayback() {
    const media = audio.current;
    if (!media) return;
    if (!media.paused) {
      media.pause();
      return;
    }
    setFailed(false);
    errorReported.current = false;
    setLoading(true);
    try {
      if (media.error) media.load();
      await media.play();
    } catch {
      reportError();
    }
  }

  function seek(seconds: number) {
    if (!audio.current) return;
    audio.current.currentTime = seconds;
    setCurrent(seconds);
  }

  function toggleMuted() {
    if (!audio.current) return;
    const nextMuted = !audio.current.muted;
    audio.current.muted = nextMuted;
    setMuted(nextMuted);
  }

  return (
    <MusicPlaybackContext.Provider
      value={{
        song,
        playing,
        loading,
        failed,
        current,
        duration,
        muted,
        togglePlayback,
        seek,
        toggleMuted,
      }}
    >
      {children}
      {song && (
        // biome-ignore lint/a11y/useMediaCaption: Theme songs are audio-only.
        <audio
          ref={audio}
          src={themeSongAudioUrl(song)}
          preload="none"
          onPlaying={() => {
            if (!playbackReported.current) {
              trackEvent("theme_song_play");
              playbackReported.current = true;
            }
            setPlaying(true);
            setLoading(false);
          }}
          onPause={() => {
            playbackReported.current = false;
            setPlaying(false);
            setLoading(false);
          }}
          onWaiting={() => setLoading(true)}
          onEnded={() => {
            trackEvent("theme_song_complete");
            playbackReported.current = false;
            setPlaying(false);
            setLoading(false);
          }}
          onError={reportError}
          onTimeUpdate={(event) => setCurrent(event.currentTarget.currentTime)}
          onDurationChange={(event) =>
            setDuration(
              Number.isFinite(event.currentTarget.duration)
                ? event.currentTarget.duration
                : 0,
            )
          }
        />
      )}
    </MusicPlaybackContext.Provider>
  );
}
