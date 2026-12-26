import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const [command, ...args] = process.argv.slice(2);
if (command !== "dev" && command !== "build") {
  throw new Error("Expected dev or build");
}

await import("./generate-responsive-images.ts");

const require = createRequire(import.meta.url);
const next = spawnSync(
  process.execPath,
  [require.resolve("next/dist/bin/next"), command, ...args],
  {
    stdio: "inherit",
  },
);
if (next.error) throw next.error;
if (next.status !== 0) process.exit(next.status ?? 1);
if (command === "build") {
  await import("./generate-bing-site-auth.ts");
  await import("./report-unused-assets.ts");
}
