import { execFileSync } from "node:child_process";
import type { Commit } from "../models/changelog.ts";

const DEFAULT_TIMESTAMP = "1970-01-01T00:00:00+00:00";

/** Preserve timestamps and Unicode; the changelog uses only each message's first line. */
export function parseCommitHistory(log: string): Commit[] {
  const fields = log.split("\0");
  const commits: Commit[] = [];
  for (let index = 0; index + 2 < fields.length; index += 3) {
    commits.push({
      id: fields[index],
      time: fields[index + 1],
      message: fields[index + 2].split("\n", 1)[0].trimEnd(),
    });
  }
  return commits;
}

export function getCommitHistory(): Commit[] {
  return parseCommitHistory(
    execFileSync(
      "git",
      ["log", "HEAD", "--date-order", "-z", "--format=%H%x00%cI%x00%B"],
      {
        cwd: process.cwd(),
        encoding: "utf-8",
        maxBuffer: 64 * 1024 * 1024,
        stdio: ["ignore", "pipe", "pipe"],
      },
    ),
  );
}

function gitLog(filePath: string, ...options: string[]): string {
  return execFileSync(
    "git",
    ["log", ...options, "--format=%aI", "--", filePath],
    {
      cwd: process.cwd(),
      encoding: "utf-8",
      stdio: ["pipe", "pipe", "ignore"],
    },
  ).trim();
}

export function getFileCreationTime(filePath: string): string {
  try {
    return (
      gitLog(filePath, "--follow", "--diff-filter=A") ||
      gitLog(filePath, "--follow").split("\n").filter(Boolean).at(-1) ||
      DEFAULT_TIMESTAMP
    );
  } catch {
    return DEFAULT_TIMESTAMP;
  }
}

export function getFileUpdateTime(filePath: string): string {
  try {
    return gitLog(filePath, "-1") || DEFAULT_TIMESTAMP;
  } catch {
    return DEFAULT_TIMESTAMP;
  }
}

export function getFileTimes(filePath: string): {
  createdAt: string;
  updatedAt: string;
} {
  return {
    createdAt: getFileCreationTime(filePath),
    updatedAt: getFileUpdateTime(filePath),
  };
}
