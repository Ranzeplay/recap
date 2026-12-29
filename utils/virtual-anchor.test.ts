import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import type { Toc } from "@stefanprobst/rehype-extract-toc";
import { defaultTreeAdapter, parseFragment } from "parse5";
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
  const headings = parseFragment(renderToStaticMarkup(result.default({})))
    .childNodes.filter(defaultTreeAdapter.isElementNode)
    .filter((node) => /^h[1-6]$/.test(node.tagName))
    .map((node) => ({
      tagName: node.tagName,
      attributes: Object.fromEntries(
        node.attrs.map(({ name, value }) => [name, value]),
      ),
      text: node.childNodes
        .map((child) => ("value" in child ? child.value : ""))
        .join(""),
    }));
  return {
    toc: result.tableOfContents as Toc,
    headings,
  };
}

test("both virtual anchor syntaxes are excluded while their IDs remain linkable", async () => {
  const { toc, headings } = await render(`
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
  const hidden = {
    class: "sr-only",
    tabindex: "-1",
    "data-virtual-anchor": "",
  };
  assert.deepEqual(
    headings.filter((heading) => "data-virtual-anchor" in heading.attributes),
    [
      {
        tagName: "h2",
        text: "Invisible",
        attributes: { ...hidden, id: "invisible" },
      },
      {
        tagName: "h2",
        text: "Custom anchor",
        attributes: { ...hidden, id: "custom-anchor" },
      },
    ],
  );
});

test("virtual headings retain slug uniqueness and visible duplicate headings remain in the TOC", async () => {
  const { toc, headings } = await render(`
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
  assert.deepEqual(
    headings.map(({ attributes }) => [
      attributes.id,
      "data-virtual-anchor" in attributes,
    ]),
    [
      ["repeated", true],
      ["repeated-1", false],
      ["repeated-2", true],
      ["repeated-3", false],
    ],
  );
});

for (const source of [
  '<VirtualAnchor id="missing-title" />',
  '<VirtualAnchor title="Missing ID" />',
  '<VirtualAnchor id="" title="Empty ID" />',
]) {
  test(`invalid anchor rejects ${source}`, async () => {
    await assert.rejects(render(source), /requires non-empty/);
  });
}
