import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test, { type TestContext } from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const exec = promisify(execFile);
const reporter = fileURLToPath(
  new URL("./report-unused-assets.ts", import.meta.url),
);

async function fixture(t: TestContext, source: string, files: string[]) {
  const root = await mkdtemp(path.join(os.tmpdir(), "recap-unused-assets-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const year = path.join(root, "content/2026");
  await mkdir(path.join(year, "assets"), { recursive: true });
  await writeFile(path.join(year, "article.mdx"), source);
  for (const file of files)
    await writeFile(path.join(year, "assets", file), "fixture");
  return exec(process.execPath, [reporter], { cwd: root });
}

test("unused-asset report is silent when every asset is referenced", async (t) => {
  const { stdout } = await fixture(t, "![Image](./assets/used.png)", [
    "used.png",
  ]);
  assert.equal(stdout, "");
});

test("unused-asset report is silent when there are no assets", async (t) => {
  const { stdout } = await fixture(t, "No assets", []);
  assert.equal(stdout, "");
});

test("unused-asset report still lists unused files", async (t) => {
  const { stdout } = await fixture(t, "![Image](./assets/used.png)", [
    "used.png",
    "unused.png",
  ]);
  assert.match(stdout, /1 unused of 2 source assets/);
  assert.match(stdout, /content\/2026\/assets\/unused\.png/);
  assert.doesNotMatch(stdout, /content\/2026\/assets\/used\.png/);
});

test("missing-reference warnings remain visible when no assets are unused", async (t) => {
  const { stdout, stderr } = await fixture(
    t,
    "![Missing](./assets/missing.png)",
    [],
  );
  assert.equal(stdout, "");
  assert.match(stderr, /Article asset references with no matching source file/);
  assert.match(stderr, /content\/2026\/assets\/missing\.png/);
});
