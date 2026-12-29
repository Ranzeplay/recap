import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import type { TestContext } from "node:test";
import sharp from "sharp";

export async function temporaryDirectory(t: TestContext, parent = os.tmpdir()) {
  const directory = await mkdtemp(path.join(parent, "recap-test-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  return directory;
}

export function writePng(
  filename: string,
  { width = 8, height = 6, background = "red" } = {},
) {
  return sharp({ create: { width, height, channels: 3, background } })
    .png()
    .toFile(filename);
}

export function htmlResponse(html: string, url?: string) {
  const response = new Response(html, {
    headers: { "content-type": "text/html" },
  });
  if (url) Object.defineProperty(response, "url", { value: url });
  return response;
}
