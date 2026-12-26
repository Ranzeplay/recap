import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import {
  copyFile,
  mkdir,
  mkdtemp,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const exec = promisify(execFile);

test("runner orders preparation, Next, and successful build finalization", async (t) => {
  const root = await mkdtemp(path.join(os.tmpdir(), "recap-run-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const utils = path.join(root, "utils");
  const next = path.join(root, "node_modules/next/dist/bin");
  const trace = path.join(root, "trace");
  await mkdir(utils, { recursive: true });
  await mkdir(next, { recursive: true });
  await copyFile(
    fileURLToPath(new URL("./run.mjs", import.meta.url)),
    path.join(utils, "run.mjs"),
  );
  for (const [file, step] of [
    ["generate-responsive-images.ts", "responsive"],
    ["generate-bing-site-auth.ts", "bing"],
    ["report-unused-assets.ts", "unused-assets"],
  ]) {
    await writeFile(
      path.join(utils, file),
      `require('node:fs').appendFileSync(process.env.TRACE, '${step}\\n')`,
    );
  }
  await writeFile(
    path.join(next, "next.js"),
    "require('node:fs').appendFileSync(process.env.TRACE, process.argv.slice(2).join(' ') + '\\n'); process.exit(Number(process.env.NEXT_EXIT || 0))",
  );
  const run = (command: string, extraEnv = {}) =>
    exec(
      process.execPath,
      [path.join(utils, "run.mjs"), command, "--example"],
      {
        cwd: root,
        env: { ...process.env, TRACE: trace, ...extraEnv },
      },
    );

  await run("build");
  assert.equal(
    await readFile(trace, "utf8"),
    "responsive\nbuild --example\nbing\nunused-assets\n",
  );
  await writeFile(trace, "");
  await run("dev");
  assert.equal(await readFile(trace, "utf8"), "responsive\ndev --example\n");
  await writeFile(trace, "");
  await assert.rejects(run("build", { NEXT_EXIT: "7" }), { code: 7 });
  assert.equal(await readFile(trace, "utf8"), "responsive\nbuild --example\n");
});
