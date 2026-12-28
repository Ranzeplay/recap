interface MarkdownNode {
  type: string;
  value?: string;
  depth?: number;
  children?: Array<MarkdownNode>;
  data?: Record<string, unknown>;
}

interface MarkdownTree extends MarkdownNode {
  children: Array<MarkdownNode>;
}

const virtualHeadingPattern = /^\^(#{1,6})\s+(.+)$/;

export default function remarkVirtualAnchor() {
  return (tree: MarkdownTree) => {
    for (const node of tree.children) {
      if (node.type !== "paragraph" || node.children?.length !== 1) continue;

      const textNode = node.children[0];
      if (textNode.type !== "text" || !textNode.value) continue;

      const match = virtualHeadingPattern.exec(textNode.value.trim());
      if (!match) continue;

      node.type = "heading";
      node.depth = match[1].length;
      node.children = [{ type: "text", value: match[2] }];
      node.data = {
        ...node.data,
        hProperties: {
          className: ["sr-only"],
          tabIndex: -1,
          dataVirtualAnchor: "",
        },
      };
    }
  };
}
