import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import type { Toc } from "@stefanprobst/rehype-extract-toc";
import * as jsxRuntime from "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";
import rehypeExcludeVirtualAnchorsFromToc, {
  rehypeRestoreVirtualAnchorsAfterToc,
} from "./rehype-exclude-virtual-anchors-from-toc.ts";
import rehypeVirtualAnchor from "./rehype-virtual-anchor.ts";
import remarkVirtualAnchor from "./remark-virtual-anchor.ts";

// Resolve MDX from its installed loader without adding another direct dependency.
const require = createRequire(import.meta.url);
const loaderRequire = createRequire(require.resolve("@mdx-js/loader"));
const { compile, run } = await import(loaderRequire.resolve("@mdx-js/mdx"));
const { default: slug } = await import(require.resolve("rehype-slug"));
const { default: extractToc } = await import(
  "@stefanprobst/rehype-extract-toc"
);
const { default: exportToc } = await import(
  "@stefanprobst/rehype-extract-toc/mdx"
);

async function render(source: string) {
  const compiled = await compile(source, {
    outputFormat: "function-body",
    remarkPlugins: [remarkVirtualAnchor],
    rehypePlugins: [
      rehypeVirtualAnchor,
      slug,
      rehypeExcludeVirtualAnchorsFromToc,
      extractToc,
      rehypeRestoreVirtualAnchorsAfterToc,
      exportToc,
    ],
  });
  const result = await run(compiled, {
    ...jsxRuntime,
    baseUrl: import.meta.url,
  });
  return {
    toc: result.tableOfContents as Toc,
    html: renderToStaticMarkup(result.default({})),
  };
}

test("both virtual anchor syntaxes are excluded while their IDs remain linkable", async () => {
  const { toc, html } = await render(`
# Main

^## Invisible

### Child

<VirtualAnchor id="custom-anchor" title="Custom anchor" />

## Next

### Ordinary child
`);
  assert.deepEqual(toc, [
    {
      depth: 1,
      value: "Main",
      id: "main",
      children: [
        { depth: 3, value: "Child", id: "child" },
        {
          depth: 2,
          value: "Next",
          id: "next",
          children: [
            { depth: 3, value: "Ordinary child", id: "ordinary-child" },
          ],
        },
      ],
    },
  ]);
  assert.match(
    html,
    /<h2[^>]*data-virtual-anchor=""[^>]*id="invisible"[^>]*>Invisible<\/h2>/,
  );
  assert.match(
    html,
    /<h2[^>]*id="custom-anchor"[^>]*data-virtual-anchor=""[^>]*>Custom anchor<\/h2>/,
  );
});

test("virtual headings retain slug uniqueness and visible duplicate headings remain in the TOC", async () => {
  const { toc, html } = await render(`
^## Repeated

## Repeated

^### Repeated

### Repeated
`);
  assert.deepEqual(toc, [
    {
      depth: 2,
      value: "Repeated",
      id: "repeated-1",
      children: [{ depth: 3, value: "Repeated", id: "repeated-3" }],
    },
  ]);
  for (const id of ["repeated", "repeated-1", "repeated-2", "repeated-3"])
    assert.match(html, new RegExp(`id="${id}"`));
});

test("invalid explicit anchors still produce a build error", async () => {
  await assert.rejects(
    render('<VirtualAnchor id="missing-title" />'),
    /requires non-empty/,
  );
});
