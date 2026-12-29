"use client";

import {
  ArrowUpRight,
  File,
  FileImage,
  FileMusic,
  FileVideo,
} from "lucide-react";
import { useState } from "react";
import { notoSerif } from "@/app/fonts/serif";
import type { AppDictionary } from "@/lib/i18n/dictionaries/en-us";

export default function AssetList({
  year,
  assets,
  labels,
}: {
  year: string;
  assets: string[];
  labels: AppDictionary["assets"];
}) {
  const [expanded, setExpanded] = useState(false);
  if (!assets.length) return null;

  return (
    <section
      id="assets"
      aria-labelledby="assets-heading"
      className="min-w-0 scroll-mt-24 border-t border-neutral-200 pt-6 dark:border-neutral-700"
    >
      <div className="mb-4 flex items-baseline gap-3">
        <h2
          id="assets-heading"
          className={`text-2xl font-bold ${notoSerif.className}`}
        >
          {labels.heading}
        </h2>
        <span className="text-sm tabular-nums text-neutral-500 dark:text-neutral-400">
          {assets.length}
        </span>
      </div>
      <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
        {(expanded ? assets : assets.slice(0, 6)).map((filename) => {
          const extension = filename.split(".").pop()?.toLowerCase() ?? "";
          const Icon = /^(jpg|jpeg|png|gif|webp|avif|svg)$/.test(extension)
            ? FileImage
            : /^(mp3|wav|ogg|m4a|flac)$/.test(extension)
              ? FileMusic
              : /^(mp4|webm|mov)$/.test(extension)
                ? FileVideo
                : File;
          return (
            <li key={filename}>
              <a
                href={`/assets/${encodeURIComponent(year)}/${encodeURIComponent(filename)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex min-w-0 items-center gap-3 py-3 text-neutral-700 transition-colors hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 dark:text-neutral-300 dark:hover:text-neutral-100"
              >
                <Icon
                  size={20}
                  className="shrink-0 text-neutral-500 dark:text-neutral-400"
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1 break-all text-sm">
                  {filename}
                </span>
                <span className="shrink-0 text-xs uppercase text-neutral-500 dark:text-neutral-400">
                  {extension}
                </span>
                <ArrowUpRight
                  size={16}
                  className="shrink-0"
                  aria-hidden="true"
                />
                <span className="sr-only">{labels.open}</span>
              </a>
            </li>
          );
        })}
      </ul>
      {assets.length > 6 && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
          className="mt-4 cursor-pointer text-sm underline underline-offset-4 hover:text-neutral-500 dark:text-neutral-300 dark:hover:text-neutral-100"
        >
          {expanded ? labels.showLess : `${labels.viewAll} (${assets.length})`}
        </button>
      )}
    </section>
  );
}
