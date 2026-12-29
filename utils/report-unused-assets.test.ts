import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import test, { type TestContext } from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { temporaryDirectory } from "./test-helpers.ts";

const exec = promisify(execFile);
const reporter = fileURLToPath(
  new URL("./report-unused-assets.ts", import.meta.url),
);

async function fixture(t: TestContext, source: string, files: string[]) {
  const root = await temporaryDirectory(t);
  const year = path.join(root, "content/2026");
  await mkdir(path.join(year, "assets"), { recursive: true });
  await writeFile(path.join(year, "article.mdx"), source);
  for (const file of files)
    await writeFile(path.join(year, "assets", file), "fixture");
  return exec(process.execPath, [reporter], { cwd: root });
}

for (const [name, source, files] of [
  ["all assets referenced", "![Image](./assets/used.png)", ["used.png"]],
  ["no assets", "No assets", []],
] as const) {
  test(`asset report is silent with ${name}`, async (t) => {
    const { stdout, stderr } = await fixture(t, source, [...files]);
    assert.deepEqual([stdout, stderr], ["", ""]);
  });
}

test("unused-asset report still lists unused files", async (t) => {
  const { stdout, stderr } = await fixture(t, "![Image](./assets/used.png)", [
    "used.png",
    "unused.png",
  ]);
  assert.match(stdout, /1 unused of 2 source assets/);
  assert.match(stdout, /content\/2026\/assets\/unused\.png/);
  assert.doesNotMatch(stdout, /content\/2026\/assets\/used\.png/);
  assert.equal(stderr, "");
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
