"use client";

import {
  ExternalLink,
  LoaderCircle,
  Music2,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { notoSans } from "@/app/fonts";
import type { AppDictionary } from "@/lib/i18n/dictionaries/en-us";
import { type ThemeSong, themeSongAudioUrl } from "@/models/themeSong";

function timeLabel(seconds: number) {
  const value = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, "0")}`;
}

export default function MusicPlayer({
  song,
  labels,
}: {
  song: ThemeSong;
  labels: AppDictionary["musicPlayer"];
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [muted, setMuted] = useState(false);
  useEffect(() => {
    const media = audio.current;
    const breakpoint = window.matchMedia("(min-width: 64rem)");
    // Stop the previous layout's player when switching between sidebar and inline.
    const pause = () => media?.pause();
    breakpoint.addEventListener("change", pause);
    return () => {
      breakpoint.removeEventListener("change", pause);
      media?.pause();
    };
  }, []);
  const buttonClass =
    "inline-flex size-9 shrink-0 cursor-pointer items-center justify-center text-neutral-500 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2";

  async function togglePlayback() {
    const media = audio.current;
    if (!media) return;
    if (!media.paused) {
      media.pause();
      return;
    }
    setFailed(false);
    setLoading(true);
    try {
      if (media.error) media.load();
      await media.play();
    } catch {
      setLoading(false);
      setFailed(true);
    }
  }

  return (
    <section
      aria-label={labels.heading}
      className={`min-w-0 border-t border-neutral-200 pt-5 dark:border-neutral-800 ${notoSans.className}`}
    >
      <p className="mb-3 text-xs text-neutral-500 dark:text-neutral-400">
        {labels.heading}
      </p>
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded bg-neutral-100 text-neutral-400 dark:bg-neutral-900">
          {song.coverUrl && !coverFailed ? (
            // biome-ignore lint/performance/noImgElement: Artwork can use a remote NetEase URL.
            <img
              src={song.coverUrl}
              alt=""
              width={44}
              height={44}
              loading="lazy"
              className="size-full object-cover"
              onError={() => setCoverFailed(true)}
            />
          ) : (
            <Music2 size={18} aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="wrap-anywhere text-sm font-medium leading-snug text-neutral-800 dark:text-neutral-200">
            {song.title}
          </p>
          <p className="mt-1 wrap-anywhere text-xs text-neutral-500 dark:text-neutral-400">
            {song.artist}
          </p>
        </div>
        {song.neteaseId && (
          <a
            href={`https://music.163.com/#/song?id=${song.neteaseId}`}
            target="_blank"
            rel="noopener noreferrer"
            title={labels.open}
            aria-label={labels.open}
            className={buttonClass}
          >
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        )}
      </div>
      {/* This is an audio-only recording; no caption track is applicable. */}
      {/* biome-ignore lint/a11y/useMediaCaption: Theme songs are audio-only. */}
      <audio
        ref={audio}
        src={themeSongAudioUrl(song)}
        preload="none"
        onPlaying={() => {
          setPlaying(true);
          setLoading(false);
        }}
        onPause={() => {
          setPlaying(false);
          setLoading(false);
        }}
        onWaiting={() => setLoading(true)}
        onEnded={() => {
          setPlaying(false);
          setLoading(false);
        }}
        onError={() => {
          setFailed(true);
          setLoading(false);
          setPlaying(false);
        }}
        onTimeUpdate={(event) => setCurrent(event.currentTarget.currentTime)}
        onDurationChange={(event) =>
          setDuration(
            Number.isFinite(event.currentTarget.duration)
              ? event.currentTarget.duration
              : 0,
          )
        }
      />
      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          className={buttonClass}
          title={playing ? labels.pause : labels.play}
          aria-label={playing ? labels.pause : labels.play}
          onClick={togglePlayback}
          aria-busy={loading}
        >
          {loading ? (
            <LoaderCircle size={18} className="motion-safe:animate-spin" />
          ) : playing ? (
            <Pause size={18} />
          ) : (
            <Play size={18} />
          )}
        </button>
        <div className="min-w-0 flex-1">
          <input
            type="range"
            min={0}
            max={duration || 1}
            step={0.1}
            value={Math.min(current, duration || 1)}
            disabled={!duration || failed}
            aria-label={labels.seek}
            className="block h-5 w-full cursor-pointer accent-neutral-700 dark:accent-neutral-300 disabled:cursor-default"
            onChange={(event) => {
              if (audio.current) {
                audio.current.currentTime = Number(event.target.value);
                setCurrent(Number(event.target.value));
              }
            }}
          />
          <div className="flex justify-between text-[10px] tabular-nums text-neutral-500 dark:text-neutral-400">
            <span>{timeLabel(current)}</span>
            <span>{timeLabel(duration)}</span>
          </div>
        </div>
        <button
          type="button"
          className={buttonClass}
          title={muted ? labels.unmute : labels.mute}
          aria-label={muted ? labels.unmute : labels.mute}
          aria-pressed={muted}
          onClick={() => {
            if (audio.current) {
              audio.current.muted = !muted;
              setMuted(!muted);
            }
          }}
        >
          {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>
      </div>
      {failed && (
        <p
          role="status"
          className="mt-2 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400"
        >
          {song.neteaseId ? labels.unavailable : labels.directUnavailable}
        </p>
      )}
    </section>
  );
}
