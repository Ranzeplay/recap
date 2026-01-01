import { execSync } from "node:child_process";

const DEFAULT_TIMESTAMP = "1970-01-01T00:00:00+00:00";

/**
 * Get the first commit time (creation time) for a file
 * @param filePath - Relative path from repo root
 * @returns ISO timestamp string, or 1970-01-01 if not found
 */
export function getFileCreationTime(filePath: string): string {
  try {
    // Use --diff-filter=A to find the commit that added the file
    // This is more reliable and cross-platform (no tail command needed)
    const timestamp = execSync(
      `git log --follow --diff-filter=A --format=%aI -- "${filePath}"`,
      {
        cwd: process.cwd(),
        encoding: "utf-8",
        stdio: ["pipe", "pipe", "ignore"],
      },
    ).trim();

    // If --diff-filter=A doesn't return anything, fall back to getting the oldest commit
    if (!timestamp) {
      const allCommits = execSync(
        `git log --follow --format=%aI -- "${filePath}"`,
        {
          cwd: process.cwd(),
          encoding: "utf-8",
          stdio: ["pipe", "pipe", "ignore"],
        },
      ).trim();
      const lines = allCommits.split("\n").filter(Boolean);
      return lines.length > 0 ? lines[lines.length - 1] : DEFAULT_TIMESTAMP;
    }

    return timestamp;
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
    const timestamp = execSync(`git log -1 --format=%aI -- "${filePath}"`, {
      cwd: process.cwd(),
      encoding: "utf-8",
      stdio: ["pipe", "pipe", "ignore"],
    }).trim();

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
export function getFileTimes(filePath: string): {
  createdAt: string;
  updatedAt: string;
} {
  return {
    createdAt: getFileCreationTime(filePath),
    updatedAt: getFileUpdateTime(filePath),
  };
}
