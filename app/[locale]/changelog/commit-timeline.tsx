"use client";

import { useRef, useState } from "react";
import type { Locale } from "@/lib/i18n/config";
import type { AppDictionary } from "@/lib/i18n/getDictionary";
import { buildLocalePath } from "@/lib/i18n/routing";
import { COMMITS_PER_PAGE, type Commit } from "@/models/changelog";

export default function CommitTimeline({
  initialCommits,
  hasOlder,
  locale,
  labels,
}: {
  initialCommits: Commit[];
  hasOlder: boolean;
  locale: Locale;
  labels: AppDictionary["changelog"];
}) {
  const [commits, setCommits] = useState(initialCommits);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const olderCommits = useRef<Commit[] | null>(null);
  const busy = useRef(false);
  const dateFormat = new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
    timeZoneName: "short",
  });
  const hasMore =
    hasOlder &&
    (olderCommits.current === null ||
      commits.length < initialCommits.length + olderCommits.current.length);

  async function loadOlder() {
    if (busy.current) return;
    busy.current = true;
    setLoading(true);
    setError(false);
    try {
      if (olderCommits.current === null) {
        const response = await fetch(
          buildLocalePath(locale, "changelog", "commits.json"),
        );
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data: unknown = await response.json();
        if (
          !Array.isArray(data) ||
          !data.every(
            (commit) =>
              commit &&
              typeof commit.id === "string" &&
              /^[a-f0-9]{40,64}$/.test(commit.id) &&
              typeof commit.time === "string" &&
              Number.isFinite(Date.parse(commit.time)) &&
              typeof commit.message === "string",
          )
        )
          throw new Error("Invalid commit history");
        olderCommits.current = data;
      }
      setCommits([
        ...initialCommits,
        ...olderCommits.current.slice(
          0,
          commits.length - initialCommits.length + COMMITS_PER_PAGE,
        ),
      ]);
    } catch {
      setError(true);
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }

  return (
    <>
      <ol
        aria-label={labels.historyLabel}
        className="ml-2 border-l border-neutral-200 dark:border-neutral-800"
      >
        {commits.map((commit) => (
          <li key={commit.id} className="relative pb-10 pl-7 last:pb-2 sm:pl-9">
            <span
              aria-hidden="true"
              className="absolute -left-1 top-2 size-2 rounded-full bg-neutral-400 ring-4 ring-white dark:bg-neutral-500 dark:ring-neutral-950"
            />
            <div className="flex flex-wrap items-baseline gap-x-3 font-mono text-xs leading-6 text-neutral-500 dark:text-neutral-400">
              <time dateTime={commit.time}>
                {dateFormat.format(new Date(commit.time))}
              </time>
              <span>{commit.id.slice(0, 7)}</span>
            </div>
            <p className="mt-1 break-words text-base leading-relaxed text-neutral-800 dark:text-neutral-200">
              {commit.message}
            </p>
          </li>
        ))}
      </ol>
      {commits.length === 0 && (
        <p className="text-neutral-500 dark:text-neutral-400">{labels.empty}</p>
      )}
      {hasMore && (
        <div className="mt-10 pl-9 sm:pl-11">
          <button
            type="button"
            onClick={loadOlder}
            disabled={loading}
            className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium transition-colors hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-wait disabled:opacity-60 dark:border-neutral-700 dark:hover:bg-neutral-900"
          >
            {loading ? labels.loading : error ? labels.retry : labels.loadOlder}
          </button>
          {error && (
            <p
              role="alert"
              className="mt-3 text-sm text-neutral-600 dark:text-neutral-400"
            >
              {labels.error}
            </p>
          )}
        </div>
      )}
      <span role="status" className="sr-only">
        {labels.shownCount.replace("{count}", String(commits.length))}
      </span>
    </>
  );
}
