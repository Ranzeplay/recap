interface Node {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
}

/** Temporarily hide marked headings from the standard TOC extractor. */
export default function rehypeExcludeVirtualAnchorsFromToc() {
  function visit(node: Node) {
    if (
      node.type === "element" &&
      /^h[1-6]$/.test(node.tagName ?? "") &&
      node.properties?.dataVirtualAnchor !== undefined
    ) {
      node.type = "virtualAnchorForToc";
    }
    for (const child of node.children ?? []) visit(child);
  }
  return (tree: Node) => visit(tree);
}

/** Restore headings immediately after extraction, before MDX serialization. */
export function rehypeRestoreVirtualAnchorsAfterToc() {
  function visit(node: Node) {
    if (node.type === "virtualAnchorForToc") node.type = "element";
    for (const child of node.children ?? []) visit(child);
  }
  return (tree: Node) => visit(tree);
}
