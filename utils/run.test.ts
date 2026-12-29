import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { temporaryDirectory } from "./test-helpers.ts";

const exec = promisify(execFile);

for (const [name, command, exit, expected] of [
  [
    "build finalization",
    "build",
    0,
    "responsive\nbuild --example\nbing\nunused-assets\n",
  ],
  ["development skips finalization", "dev", 0, "responsive\ndev --example\n"],
  [
    "failed build skips finalization",
    "build",
    7,
    "responsive\nbuild --example\n",
  ],
] as const) {
  test(`runner preserves order for ${name}`, async (t) => {
    const root = await temporaryDirectory(t);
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
      "require('node:fs').appendFileSync(process.env.TRACE, process.argv.slice(2).join(' ') + '\\n'); process.exit(Number(process.env.NEXT_EXIT))",
    );
    const run = exec(
      process.execPath,
      [path.join(utils, "run.mjs"), command, "--example"],
      {
        cwd: root,
        env: { ...process.env, TRACE: trace, NEXT_EXIT: String(exit) },
      },
    );
    if (exit) await assert.rejects(run, { code: exit });
    else await run;
    assert.equal(await readFile(trace, "utf8"), expected);
  });
}
