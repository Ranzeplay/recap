import { execSync } from "node:child_process";

const DEFAULT_TIMESTAMP = "1970-01-01T00:00:00+00:00";

/**
 * Get the first commit time (creation time) for a file
 * @param filePath - Relative path from repo root
 * @returns ISO timestamp string, or 1970-01-01 if not found
 */
export function getFileCreationTime(filePath: string): string {
  try {
    const timestamp = execSync(
      `git log --follow --format=%aI -- "${filePath}" | tail -1`,
      {
        cwd: process.cwd(),
        encoding: "utf-8",
        stdio: ["pipe", "pipe", "ignore"],
      },
    ).trim();

    return timestamp || DEFAULT_TIMESTAMP;
  } catch {
    return DEFAULT_TIMESTAMP;
  }
}

/**
 * Get the last commit time (update time) for a file
 * @param filePath - Relative path from repo root
 * @returns ISO timestamp string, or 1970-01-01 if not found
 */
export function getFileUpdateTime(filePath: string): string {
  try {
    const timestamp = execSync(
      `git log -1 --format=%aI -- "${filePath}"`,
      {
        cwd: process.cwd(),
        encoding: "utf-8",
        stdio: ["pipe", "pipe", "ignore"],
      },
    ).trim();

    return timestamp || DEFAULT_TIMESTAMP;
  } catch {
    return DEFAULT_TIMESTAMP;
  }
}

/**
 * Get both creation and update times for a file
 * @param filePath - Relative path from repo root
 * @returns Object with createdAt and updatedAt timestamps, defaults to 1970-01-01 if not found
 */
export function getFileTimes(
  filePath: string,
): { createdAt: string; updatedAt: string } {
  return {
    createdAt: getFileCreationTime(filePath),
    updatedAt: getFileUpdateTime(filePath),
  };
}
