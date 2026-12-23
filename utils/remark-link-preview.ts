interface Node {
  type: string;
  url?: string;
  value?: string;
  children?: Node[];
  name?: string;
  attributes?: { type: string; name: string; value: string }[];
}

function text(node: Node): string {
  return node.value ?? node.children?.map(text).join("") ?? "";
}

/** Turn paragraphs containing only an external Markdown link into preview cards. */
export default function remarkLinkPreview() {
  return (tree: Node) => {
    function visit(node: Node) {
      if (node.type === "paragraph" && node.children?.length === 1) {
        const link = node.children[0];
        if (
          link.type === "link" &&
          link.url &&
          /^https?:\/\//i.test(link.url)
        ) {
          node.type = "mdxJsxFlowElement";
          node.name = "LinkPreview";
          node.attributes = [
            { type: "mdxJsxAttribute", name: "href", value: link.url },
            {
              type: "mdxJsxAttribute",
              name: "label",
              value: text(link) || link.url,
            },
          ];
          node.children = [];
          return;
        }
      }
      for (const child of node.children ?? []) visit(child);
    }
    visit(tree);
  };
}
