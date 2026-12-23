import { execFileSync } from "node:child_process";

const DEFAULT_TIMESTAMP = "1970-01-01T00:00:00+00:00";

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
